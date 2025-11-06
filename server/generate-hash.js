// File: server/generate-hash.js
const bcrypt = require('bcryptjs');
const passwordToHash = 'password123';
const saltRounds = 10; // Standard number of salt rounds

bcrypt.hash(passwordToHash, saltRounds, function(err, hash) {
    if (err) {
        console.error("Error generating hash:", err);
        return;
    }
    console.log("Password:", passwordToHash);
    console.log("Generated Hash:", hash);
    console.log("\nCopy the 'Generated Hash' value above and run the SQL command.");
});