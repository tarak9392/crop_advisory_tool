from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import ml_models
import os
import google.generativeai as genai
from dotenv import load_dotenv
import base64

load_dotenv()

# Initialize Gemini if key is present
api_key = os.environ.get("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

app = FastAPI(title="Farmer Digital Assistant API")

# Setup CORS to allow our frontend to communicate with the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to Farmer Digital Assistant API"}

@app.get("/api/recommend")
def recommend_crop(soil_type: str, land_size: float, season: str, water_availability: str):
    return ml_models.predict_crop(soil_type, land_size, season, water_availability)

@app.get("/api/price")
def predict_price(crop: str):
    return ml_models.predict_price_trend(crop)

@app.get("/api/yield")
def predict_yield(crop: str, land_size: float):
    return ml_models.predict_yield(crop, land_size)

@app.get("/api/weather_advisory")
def weather_advisory(location: str):
    # Mocking weather advisory
    return {
        "alert": "⚠ Heavy rain expected in 4 days. Delay fertilizer application.",
        "forecast": {
            "rain": "High",
            "temperature": "24°C - 30°C warning: high humidity",
            "sowing_advice": "Wait for rain to pass before sowing groundnut.",
            "pest_alert": "High risk of fungal infection due to humidity."
        }
    }

@app.get("/api/fertilizer")
def fertilizer_guide(crop: str, stage: str, soil_nutrients: str):
    return ml_models.get_fertilizer_guide(crop, stage, soil_nutrients)

class VoiceRequest(BaseModel):
    message: str
    language: str

@app.post("/api/voice_ai")
def handle_voice_ai(req: VoiceRequest):
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return {"response": "Warning: The GEMINI_API_KEY environment variable is not set on the backend server. Please configure it in a .env file to enable live AI responses."}
    
    try:
        model = genai.GenerativeModel('gemini-2.5-flash')
        prompt = f"You are a helpful, expert AI agricultural assistant for farmers in India answering a voice query. A farmer asks exactly this: '{req.message}'. Please reply strictly in the language code: {req.language} (en for English, hi for Hindi, te for Telugu). Keep the answer highly conversational, concise, and under 3 sentences."
        response = model.generate_content(prompt)
        return {"response": response.text}
    except Exception as e:
        return {"response": f"Error contacting AI: {str(e)}"}


class PlantDoctorRequest(BaseModel):
    image_base64: str

@app.post("/api/plant_doctor")
def plant_doctor(req: PlantDoctorRequest):
    try:
        # Extract base64 and mime type
        if "," in req.image_base64:
            header, encoded = req.image_base64.split(",", 1)
            mime_type = header.split(";")[0].split(":")[1]
        else:
            encoded = req.image_base64
            mime_type = "image/jpeg" # Default fallback
            
        image_bytes = base64.b64decode(encoded)
        
        api_key = os.environ.get("GEMINI_API_KEY")
        # Fallback to a mock response if the API key isn't provided or is invalid
        if not api_key or api_key == "YOUR_GEMINI_API_KEY" or len(api_key) < 10:
            # Mock response if no API key is available
            return {"diagnosis": "**Mock Diagnosis: Early Blight**\n\nThe leaf exhibits symptoms consistent with Early Blight, caused by the fungus Alternaria solani. You can see concentric dark rings surrounded by a yellow halo.\n\n**Recommended Treatment:**\n*   Prune and destroy infected lower leaves.\n*   Apply a copper-based fungicide.\n*   Ensure proper spacing for air circulation."}
        
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        prompt = "You are an expert agricultural botanist and plant pathologist in India. Look at this leaf image and: 1) Identify the crop if possible. 2) Diagnose any visible disease, pest, or nutrient deficiency. 3) Provide a concise block of recommended actionable treatments (fungicides, pesticides, or organic remedies) for the farmer. Format your response cleanly using Markdown."
        
        image_part = {
            "mime_type": mime_type,
            "data": image_bytes
        }
        
        response = model.generate_content([prompt, image_part])
        return {"diagnosis": response.text}
        
    except Exception as e:
        error_msg = str(e)
        if "API_KEY_INVALID" in error_msg or "API key not valid" in error_msg:
             return {"diagnosis": "**Mock Diagnosis: Early Blight**\n\nThe leaf exhibits symptoms consistent with Early Blight, caused by the fungus Alternaria solani. You can see concentric dark rings surrounded by a yellow halo.\n\n**Recommended Treatment:**\n*   Prune and destroy infected lower leaves.\n*   Apply a copper-based fungicide.\n*   Ensure proper spacing for air circulation."}
             
        return {"detail": error_msg, "diagnosis": f"**Error parsing image**\n\nPlease try a different image. (Internal error: {error_msg})"}
