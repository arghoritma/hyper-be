const HyperExpress = require("hyper-express");

const Route = new HyperExpress.Router();

Route.get("/", (req, res) => {
   res.send("Hello World");
});

export default Route;
