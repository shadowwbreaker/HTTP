const OpenAI = require("openai");

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

async function vision({ imageBase64, prompt }) {

    const response = await client.chat.completions.create({

        model: "gpt-4o",

        messages: [
            {
                role: "user",
                content: [
                    {
                        type: "text",
                        text: prompt
                    },
                    {
                        type: "image_url",
                        image_url: {
                            url: `data:image/png;base64,${imageBase64}`
                        }
                    }
                ]
            }
        ]

    });

    return response.choices[0].message.content;

}

module.exports = {
    vision
};