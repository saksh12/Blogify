const mongoose = require("mongoose");
const { createHmac, randomBytes } = require("crypto");

const {createTokenForUser,validateToken} = require("../services/authentication");

const userSchema = new mongoose.Schema({
    fullName:{
        type: String,
        required: true,
    },

    email: {
        type:String,
        required: true,
        unique: true,
    },
    salt: {
        type: String,
    },
    password: {
        type: String,
        required: true,
        unique: true,
    },

    profileImageURL: {
        type: String,
        default: "public\images\Screenshot 2025-10-30 100507.png"
    },

    role: {
        type: String,
        enum: ["USER","ADMIN"],
        default: "USER",
        
    }
},
{timestamps: true});

userSchema.pre("save", function(next){
    const user = this;
    if(!user.isModified("password")) return ;

    const salt = randomBytes(16).toString();
    const hash = createHmac('sha256', salt)
               .update(user.password)
               .digest('hex');
    this.salt = salt;
    this.password = hash;

    next();
});

userSchema.static("matchPasswordAndGenerateToken", async function(email,password){
    const user = await this.findOne({email}); 
    if(!user) throw new Error("User not found");
    const salt =user.salt;
    const hashedPassword = user.password;

    userProvidedHash = createHmac('sha256', salt)
               .update(password)
               .digest('hex');

    if( hashedPassword !== userProvidedHash) throw new Error("Incorrect Password");
    
    const token = createTokenForUser(user);
    return token;


} )



const userModel = mongoose.model("user",userSchema);

module.exports = userModel;


