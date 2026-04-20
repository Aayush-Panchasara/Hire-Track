const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const envFilePath = path.join(__dirname, 'src/environments/environment.ts');
dotenv.config();
const content = `
export const environment = {
  production: true,
  SUPABASEURL: '${process.env.SUPABASEURL}',
  SUPABASEKEY: '${process.env.SUPABASEKEY}',
};
`;

fs.writeFileSync(envFilePath, content);
console.log('environment.ts generated successfully');
