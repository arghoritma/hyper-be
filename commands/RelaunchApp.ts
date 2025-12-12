require('dotenv').config() 
import DB from "../app/services/DB";
const util = require('node:util');

const exec = util.promisify(require('node:child_process').exec);

  (async () => {
    
    
    const instances = await DB.from("instances");

    await exec(`pm2 start server.js`)

    for await (const item of instances) {
      try {
      
        await exec(
          `WHATSAPP_PORT=${item.port} CS_ID=${item.id} BUSINESS_URL=${item.business_url} pm2 start server.js --name wa-${item.id}`
       );
      } catch (error) {
        
      }
    } 
 
    
    process.exit(1);
  })()

