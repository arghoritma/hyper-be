const net = require("net");
import { v4, v5 } from "uuid";
import DB from "../services/DB";
import axios from "axios";
import { createWriteStream } from "fs";

export function generateUUID() {
  const randomHex = () =>
    Math.floor((1 + Math.random()) * 0x10000)
      .toString(16)
      .substring(1);

  const uuid = `${randomHex()}${randomHex()}-${randomHex()}-${randomHex()}-${randomHex()}-${randomHex()}${randomHex()}${randomHex()}`;

  return uuid;
}

export function spin(spun) {
  var match;

  var SPINTAX_PATTERN = /\{[^"\r\n\}]*\}/;

  while ((match = spun.match(SPINTAX_PATTERN))) {
    match = match[0];
    var candidates = match.substring(1, match.length - 1).split("|");
    spun = spun.replace(
      match,
      candidates[Math.floor(Math.random() * candidates.length)]
    );
  }
  return spun;
}

export async function downloadFileFromUrl(media_url, name = "") {
  let attachment = null;

  let ext = media_url.includes("/ipaymu/qr")
    ? "png"
    : media_url.split(".").pop();

  if (
    [
      "jpg",
      "jpeg",
      "png",
      "gif",
      "pdf",
      "xls",
      "xlsx",
      "doc",
      "docx",
      "ppt",
      "pptx",
      "mp4",
    ].includes(ext) == false
  ) {
    throw new Error("Invalid file type");
  }

  const newFileName = v5(media_url, v5.DNS) + "." + ext;

  const check = await DB.table("assets").where("id", newFileName).first();

  if (check) {
    console.log("exists");
    attachment = check;
  } else {
    const res = await axios({
      method: "get",
      url: media_url,
      responseType: "stream",
    });

    if (parseInt(res.headers["content-length"]) > 1024 * 1024 * 5) {
      throw new Error("File size is too large");
    }

    const save_path = `${process.env.STORAGE_FOLDER}/${newFileName}`;

    res.data.pipe(createWriteStream(save_path));

    let mime_type = res.headers["content-type"];

    if (mime_type == "application/octet-stream") {
      if (["jpg", "jpeg", "png", "gif"].includes(ext))
        mime_type = "image/" + ext;
    }
    const asset = {
      id: newFileName,
      size: parseInt(res.headers["content-length"]),
      name: name || newFileName,
      type: mime_type,
      created_at: Date.now(),
    };

    await DB.table("assets").insert(asset);

    attachment = asset;
  }

  return attachment;
}

export function isPortInUse(port) {
  return new Promise((resolve, reject) => {
    const server = net.createServer();

    server.on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        resolve(true); // Port is in use
      } else {
        reject(err); // Other error
      }
    });

    server.listen(port, () => {
      server.close(() => {
        resolve(false); // Port is available
      });
    });
  });
}

export async function searchForAvailablePort(staff_id) {
  const check_staff = await DB.table("ports")
    .where("staff_id", staff_id)
    .first();

  if (check_staff) {
    return check_staff.port;
  } else {
    const latest_port = await DB.table("ports").orderBy("port", "desc").first();

    if (latest_port) {
      const new_port = latest_port.port + 1;

      await DB.table("ports").insert({ port: new_port, staff_id: staff_id });

      return new_port;
    }
  }
}
