// const axios = require("axios");

// const extractTextFromPDF = require("../utils/pdfExtractor");

// const summarizeText = async (req, res) => {

//   try {

//     let text = req.body.text;

//     // PDF Handling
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

//     // HuggingFace API Request
//     const response = await axios.post(
//       "https://router.huggingface.co/hf-inference/models/facebook/bart-large-cnn",
//       {
//         inputs: `
//         Summarize the following content professionally:

//         ${text.substring(0, 2000)}
//         `,
//         parameters: {
//           max_length: 180,
//           min_length: 60,
//           do_sample: false,
//         },
//       },
//       {
//         headers: {
//           Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
//           "Content-Type": "application/json",
//         },
//       }
//     );

//     // Extract Summary
//     const summary = response.data[0].summary_text;

//     // Response
//     res.status(200).json({
//       success: true,
//       summary,
//     });

//   } catch (error) {

//     console.log("FULL ERROR:");
//     console.log(error.response?.data || error.message);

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

    // Better Prompt
    const prompt = `
You are an advanced AI text summarizer.

Generate a detailed, professional, and easy-to-understand summary of the following content.

Instructions:
- Keep all important concepts
- Explain clearly
- Use medium-length summary
- Maintain readability
- Include major points
- Use proper paragraph structure
- Avoid extremely short summaries

Content:
${text.substring(0, 3000)}
`;

    // HuggingFace API Request
    const response = await axios.post(
      "https://router.huggingface.co/hf-inference/models/facebook/bart-large-cnn",
      {
        inputs: prompt,
        parameters: {
          max_length: 300,
          min_length: 120,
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