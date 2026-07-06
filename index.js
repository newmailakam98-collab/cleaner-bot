const express = require('express');
const axios = require('axios');
const app = express();

app.use(express.json());

// تۆکنی بۆتەکەت لێرە دابنێ
const BOT_TOKEN = '8374601741:AAFlBqy4-4YXHx5mo7l-yn1qWxWwmPU8YLc';
const TELEGRAM_API = `https://api.telegram.org/bot${BOT_TOKEN}`;

app.post('/webhook', async (req, res) => {
    try {
        const { message } = req.body;
        if (message) {
            const chatId = message.chat.id;
            const messageId = message.message_id;
            const fromId = message.from ? message.from.id : null;

            // پشکنیین بۆ ئەوەی بزانین نێرەرەکە ئەدمینە؟
            const memberRes = await axios.get(`${TELEGRAM_API}/getChatMember?chat_id=${chatId}&user_id=${fromId}`);
            const status = memberRes.data.result ? memberRes.data.result.status : '';
            const isAdmin = status === 'creator' || status === 'administrator';

            if (!isAdmin) {
                const hasLink = message.entities && message.entities.some(e => e.type === 'url' || e.type === 'text_link');
                const isForward = message.forward_from || message.forward_from_chat;

                // ئەگەر نامەکە لینک یان فۆروارد بوو، بیسڕەوە
                if (hasLink || isForward) {
                    await axios.get(`${TELEGRAM_API}/deleteMessage?chat_id=${chatId}&message_id=${messageId}`);
                }
            }
        }
    } catch (error) {
        // پشتگوێخستنی هەڵەکان بۆ ئەوەی سێرڤەرەکە نەکەوێت
    }
    return res.sendStatus(200);
});

app.get('/', (req, res) => {
    res.send('سێرڤەرەکە بە سەرکەوتوویی کار دەکات!');
});

app.listen(process.env.PORT || 3000, () => {
    console.log('Server is running...');
});
