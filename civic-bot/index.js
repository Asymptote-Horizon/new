const TelegramBot = require('node-telegram-bot-api').default;

// 🔴 YOUR BOT TOKEN (Remove backslashes in the token string)
const token = '8937553196:AAGyCjeWoyTgKF6ZI9CmljZMOVujLvGucj0';

const bot = new TelegramBot(token, { polling: true });

// 🔗 YOUR WEBSITE LINKS
const FULL_FORM_LINK = "https://new-alpha-seven-39.vercel.app/citizen/report";
const PHOTO_UPLOAD_LINK = "https://new-alpha-seven-39.vercel.app/verification";

// Store simple user state
let users = {};

// Fix: Proper regular expression syntax (/\/start/)
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    // Reset state on start
    delete users[chatId];
    bot.sendMessage(chatId, "Welcome to Civic Complaint Bot 👋\nEnter your username:");
});

// Handle incoming messages
bot.on('message', (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text;

    // Ignore non-text messages or /start (handled by bot.onText above)
    if (!text || text === '/start') return;

    // Step 1: Username input
    if (!users[chatId]) {
        users[chatId] = { username: text };

        bot.sendMessage(chatId, `Logged in as ${text} ✅\n\nChoose an option:`, {
            reply_markup: {
                keyboard: [
                    ["Fill complaint here"],
                    ["Open full website form"]
                ],
                resize_keyboard: true
            }
        });
        return;
    }

    // Step 2: Menu selections
    if (text === "Open full website form") {
        bot.sendMessage(chatId, `Click here to fill full form:\n${FULL_FORM_LINK}`);
        return;
    }

    if (text === "Fill complaint here") {
        users[chatId].step = "issue";
        bot.sendMessage(chatId, "Enter issue type (e.g., pothole):");
        return;
    }

    // Step 3: Collect complaint details
    if (users[chatId].step === "issue") {
        users[chatId].issue = text;
        users[chatId].step = "description";

        bot.sendMessage(chatId, "Enter description:");
        return;
    }

    if (users[chatId].step === "description") {
        users[chatId].description = text;
        users[chatId].step = "done";

        bot.sendMessage(
            chatId, 
            "✅ Details saved.\n\nNow upload photo here:\n" + PHOTO_UPLOAD_LINK
        );
        return;
    }
});