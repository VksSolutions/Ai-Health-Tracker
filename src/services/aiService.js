export const analyzeSymptoms = async (symptomsText) => {
  try {
    const response = await fetch('/api/analyze/text', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ symptoms: symptomsText })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Server error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Analysis Proxy Error (Text):", error);
    throw new Error(error.message || "Failed to analyze symptoms. Check if backend is running.");
  }
};

export const analyzeImage = async (imageFile) => {
  try {
    const formData = new FormData();
    formData.append('image', imageFile);

    const response = await fetch('/api/analyze/image', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Server error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Analysis Proxy Error (Image):", error);
    throw new Error(error.message || "Failed to analyze the image. Check if backend is running.");
  }
};

export const sendChatMessage = async (history, message, context) => {
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ history, message, context })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Server error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Chat Proxy Error:", error);
    throw new Error(error.message || "Failed to send message to AI.");
  }
};

export const generateNutritionPlan = async (goal, language) => {
  try {
    const response = await fetch('/api/nutrition', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ goal, language })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Server error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Nutrition Proxy Error:", error);
    throw new Error(error.message || "Failed to generate nutrition plan.");
  }
};

export const analyzeMedicalReport = async (imageFile) => {
  try {
    const formData = new FormData();
    formData.append('image', imageFile);

    const response = await fetch('/api/analyze/report', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Server error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Report Analysis Proxy Error:", error);
    throw new Error(error.message || "Failed to interpret the report.");
  }
};

export const findGenericMedicines = async (name, language) => {
  try {
    const response = await fetch('/api/medicine/generic', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name, language })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Server error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Generic Finder Proxy Error:", error);
    throw new Error(error.message || "Failed to find generic alternatives.");
  }
};
