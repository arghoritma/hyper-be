import "dotenv/config";
import DB from "./app/services/DB";
import routes from "./routes";
import HyperExpress from "hyper-express";

const webserver = new HyperExpress.Server();
const PORT = Number(process.env.PORT)

webserver.use(routes);

DB.migrate.latest();

webserver
   .listen(PORT, "0.0.0.0")
   .then((response) => {
      console.log("http://localhost:" + PORT);
   })
   .catch((err: any) => {
      if (err.code === "EADDRINUSE") {
         console.error(`Port ${PORT} is already in use. Exiting...`);
         process.exit(1);
      } else {
         console.error(err);
      }
   });

process.on("SIGTERM", () => {
   console.info("SIGTERM signal received.");
   process.exit(0);
});
