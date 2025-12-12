import type { Knex } from "knex";
require('dotenv').config()
// Update with your config settings.

 
const config: { [key: string]: Knex.Config } = {

  development: {
    client: "better-sqlite3",
    connection: {
      filename: `./db/${process.env.CS_ID}.sqlite3`
    },
    useNullAsDefault: true
  }

};

export default config