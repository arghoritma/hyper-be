import config from "../../knexfile";

require("dotenv").config();

const dbInstance = {};

import DBInstance from "knex";

import { Knex } from "knex";

interface DBType extends Knex {
  connection: (stage: string) => DBType;
}

let DB = DBInstance(config[process.env.DB_CONNECTION]) as DBType;

DB.connection = (domain) => {
  if (process.env.FORCE_DB) {
    domain = process.env.FORCE_DB;
  }

  if (dbInstance[domain]) {
    return dbInstance[domain];
  } else {
    dbInstance[domain] = DBInstance({
      client: "better-sqlite3",
      connection: {
        filename:
          process.env.NODE_ENV == "development"
            ? `./db/${domain}.sqlite3`
            : `../../db/${domain}.sqlite3`,
      },
      useNullAsDefault: true,
    });

    return dbInstance[domain];
  }
};
export default DB;