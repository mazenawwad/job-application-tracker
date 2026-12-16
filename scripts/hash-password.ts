import bcrypt from "bcryptjs";

(async() =>{
  const hash1 = await bcrypt.hash("Password1", 12);
  
  console.log(hash1);
  
} )()