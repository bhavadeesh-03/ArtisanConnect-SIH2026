import os
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()

def generate_product_description(data: dict, image_bytes: bytes, mime_type: str, mode: str = "generate", voice_text: str = "") -> str:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY is missing or not configured.")

    client = genai.Client(api_key=api_key)

    if mode == "enhance":
        prompt = f"""You are an expert marketplace product copywriter specializing in traditional handmade and artisan products.

The supplied artisan text below is the primary source of truth.
Correct grammar and improve readability.
Expand short descriptions into 5–7 meaningful bullet points.
Use the product image to understand visible characteristics.
Combine the artisan's information with visually supported details.
Never invent unsupported facts.
Do not change the product identity.
Do not invent certifications, origin, awards, materials, dimensions, pricing or claims.
Produce only the final catalogue description.
Do not include headings such as "Enhanced Description".
Do not explain what was changed.

FORMAT REQUIREMENT:
Return ONLY the bullet points.
Use a simple bullet format starting with '•'.
Do not use numbered lists.
Do not wrap the entire output in quotation marks.
Each bullet should contain ONE meaningful piece of information.
Do not include empty filler bullets.

Artisan's Text:
"{voice_text}"

Return only the final bullet points."""
    else:
        prompt = f"""You are an expert marketplace product copywriter specializing in traditional handmade and artisan products.

Please inspect the supplied product image and identify ONLY visually supported characteristics, such as visible shape, form, structure, apparent design, patterns, carvings, texture, colors, finish, decorative elements, apparent construction style, and apparent use/purpose when reasonably obvious.
Combine these visual observations with facts explicitly provided in the form metadata below.

CRITICAL ANTI-HALLUCINATION RULE:
Never invent facts that cannot be established from either the image or the explicitly supplied metadata.
For example, do NOT claim locally sourced materials, specific regional origin, traditional techniques, tribal heritage, specific species of wood, exact dimensions, durability, awards, waterproofing, or other hidden details unless they are visibly obvious or explicitly supplied in the metadata.
If something is visually apparent but its exact identity is uncertain, describe what is visible rather than guessing (e.g., say "The surface has a polished-looking finish" instead of "professionally polished with teak oil").

DESCRIPTION STYLE:
The output should be:
- 5–7 meaningful sentences
- Natural, descriptive, and product-specific
- Marketplace-quality and visually grounded
- Attractive but truthful
- Not repetitive, not a database summary, not a list of fields, and not written as bullet points.

Focus on what makes THIS PARTICULAR PRODUCT visually distinctive.
Use the supplied product name naturally.
Use form metadata naturally only where useful. Do NOT mechanically mention category, price, crafting time, batch quantity, or dimensions just because they exist in the metadata.

Product Information:
Name: {data.get('name', 'Unknown')}
Category: {data.get('category', 'Unknown')}
Material: {data.get('material', 'Not specified')}
Time required to craft: {data.get('time_required', 'Not specified')}
Quantity produced per batch: {data.get('quantity_produced', 'Not specified')}
Final price: {data.get('price', 'Not specified')}

Return only the final description."""
        min_sentences = 5

    image_part = types.Part.from_bytes(data=image_bytes, mime_type=mime_type)

    try:
        response = client.models.generate_content(
            model='gemini-3.6-flash',
            contents=[prompt, image_part],
        )
        
        description = response.text.strip()
        
        if mode == "enhance":
            # Validation for minimum 4 bullet points
            bullets = [line for line in description.split("\n") if line.strip().startswith("•")]
            if len(bullets) < 4:
                retry_prompt = prompt + "\n\nCRITICAL INSTRUCTION: Your previous response was too short. You MUST provide at least 4 meaningful bullet points starting with '•' based on the given fields and image without inventing unsupported facts."
                
                response = client.models.generate_content(
                    model='gemini-3.6-flash',
                    contents=[retry_prompt, image_part],
                )
                description = response.text.strip()
        else:
            # Validation for minimum 5 sentences
            sentences = [s for s in description.replace("?", ".").replace("!", ".").split(".") if len(s.strip()) > 10]
            
            if len(sentences) < 5:
                # ONE controlled retry
                retry_prompt = prompt + "\n\nCRITICAL INSTRUCTION: Your previous response was too short. You MUST provide at least 5 meaningful sentences based on the provided details. Expand on the visible craftsmanship and characteristics based on the given fields and image."
                
                response = client.models.generate_content(
                    model='gemini-3.6-flash',
                    contents=[retry_prompt, image_part],
                )
                description = response.text.strip()

        return description
    except:
        pass