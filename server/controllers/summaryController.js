// const {
//   GoogleGenerativeAI,
// } = require("@google/generative-ai");

// const extractTextFromPDF = require("../utils/pdfExtractor");

// const genAI = new GoogleGenerativeAI(
//   process.env.GEMINI_API_KEY
// );

// const summarizeText = async (req, res) => {

//   try {

//     console.log(req.body);

//     let text = req.body.text;

//     const modelName = req.body.model;

//     // PDF Upload Handling
//     if (req.file) {

//       text = await extractTextFromPDF(req.file.buffer);

//     }

//     // Validation
//     if (!text) {

//       return res.status(400).json({
//         success: false,
//         message: "Text is required",
//       });

//     }

//     // Default Gemini Model
//     let selectedModel = "gemini-2.0-flash";

//     // Future Multiple Models Logic
//     switch (modelName) {

//       case "Gemini Pro":
//         selectedModel = "gemini-2.0-flash";
//         break;

//       case "OpenAI GPT":
//         selectedModel = "gemini-2.0-flash";
//         break;

//       case "Claude AI":
//         selectedModel = "gemini-2.0-flash";
//         break;

//       case "Llama 3":
//         selectedModel = "gemini-2.0-flash";
//         break;

//       case "Mistral AI":
//         selectedModel = "gemini-2.0-flash";
//         break;

//       default:
//         selectedModel = "gemini-2.0-flash";

//     }

//     // Gemini Model
//     const model = genAI.getGenerativeModel({
//       model: selectedModel,
//     });

//     // Prompt
//     const prompt = `
//     Generate a professional, concise and meaningful summary 
//     of the following content.

//     Content:
//     ${text}
//     `;

//     // Generate Response
//     const result = await model.generateContent(prompt);

//     const response = result.response.text();

//     // Send Response
//     res.status(200).json({
//       success: true,
//       summary: response,
//     });

//   } catch (error) {

//     console.log("FULL ERROR:");
//     console.log(error);

//     res.status(500).json({
//       success: false,
//       message: "Error generating summary",
//     });

//   }

// };

// module.exports = {
//   summarizeText,
// };
const axios = require("axios");

const extractTextFromPDF = require("../utils/pdfExtractor");

const summarizeText = async (req, res) => {

  try {

    let text = req.body.text;

    // PDF Handling
    if (req.file) {

      text = await extractTextFromPDF(req.file.buffer);

    }

    // Validation
    if (!text) {

      return res.status(400).json({
        success: false,
        message: "Text is required",
      });

    }

    // HuggingFace API Request
    const response = await axios.post(
      "https://router.huggingface.co/hf-inference/models/facebook/bart-large-cnn",
      {
        inputs: `
        Summarize the following content professionally:

        ${text.substring(0, 2000)}
        `,
        parameters: {
          max_length: 180,
          min_length: 60,
          do_sample: false,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    // Extract Summary
    const summary = response.data[0].summary_text;

    // Response
    res.status(200).json({
      success: true,
      summary,
    });

  } catch (error) {

    console.log("FULL ERROR:");
    console.log(error.response?.data || error.message);

    res.status(500).json({
      success: false,
      message: "Error generating summary",
    });

  }

};

module.exports = {
  summarizeText,
};