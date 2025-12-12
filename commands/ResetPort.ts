
  import DB from "../app/services/DB";

  (async () => {
    
    const users = await DB.from("ports").delete()

    console.log(users);
    
    process.exit(1);
  })()

