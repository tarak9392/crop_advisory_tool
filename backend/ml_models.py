import random
from datetime import datetime, timedelta

def predict_crop(soil_type: str, land_size: float, season: str, water_availability: str):
    """Mock Random Forest Classifier logic"""
    # Hardcoded based on Indian agriculture contexts for a hackathon demo
    recommendations = {
        "Red": ["Groundnut", "Pigeon Pea", "Cotton"],
        "Black": ["Cotton", "Soybean", "Wheat"],
        "Sandy": ["Pearl Millet", "Green Gram", "Castor"]
    }
    
    base_crops = recommendations.get(soil_type, ["Wheat", "Rice", "Maize"])
    
    return {
        "top_crops": [
            {"name": base_crops[0], "expected_yield": f"{land_size * random.uniform(2.5, 3.5):.1f} tons", "risk": "Low", "water_needs": "Moderate"},
            {"name": base_crops[1], "expected_yield": f"{land_size * random.uniform(1.8, 2.5):.1f} tons", "risk": "Medium", "water_needs": "Low"},
            {"name": base_crops[2], "expected_yield": f"{land_size * random.uniform(3.0, 4.5):.1f} tons", "risk": "High", "water_needs": "High"}
        ]
    }

def predict_price_trend(crop: str):
    """Mock ARIMA logic for price prediction"""
    base_price = random.randint(3000, 6000)
    trend = []
    current_date = datetime.now()
    
    # Generate 30 days of mock data
    for i in range(30):
        date = current_date + timedelta(days=i)
        # Adding some random walk to simulate price movement
        base_price += random.randint(-50, 60)
        trend.append({
            "date": date.strftime("%Y-%m-%d"),
            "price": base_price
        })
        
    trend_percentage = round((trend[-1]["price"] - trend[0]["price"]) / trend[0]["price"] * 100, 2)
    direction = "increase" if trend_percentage > 0 else "decrease"
    
    return {
        "current_price": f"₹{trend[0]['price']} / quintal",
        "trend_data": trend,
        "prediction": f"{crop} price likely to {direction} {abs(trend_percentage)}% next month."
    }

def predict_yield(crop: str, land_size: float):
    """Mock Linear Regression for yield prediction"""
    base_yield_per_acre = random.uniform(1.5, 4.0)
    total_yield = base_yield_per_acre * land_size
    return {
        "estimated_yield": f"{total_yield:.2f} tons",
        "optimal_conditions": "Needs regular watering every 3 days."
    }

def get_fertilizer_guide(crop: str, stage: str, soil_nutrients: str):
    """Rule-based mock for fertilizer guide"""
    if "Nitrogen" not in soil_nutrients:
        return {"action": f"Apply 20kg Nitrogen this week for {crop} at {stage} stage."}
    return {"action": "Soil nutrients are optimal. Maintain current irrigation."}
