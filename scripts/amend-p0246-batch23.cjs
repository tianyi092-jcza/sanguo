// p0246 諸葛恪 batch23：a04-064:43–46 四段層塊回補
// - zhugeke-excl-023（:43 全段）舊 QO 排除轉 span：term 刪，quote＝from＝全段原文，through＝末句
// - zhugeke-excl-024（:44 全段）舊 QO 排除轉 span：同上
// - zhugeke-excl-025（:45 全段）舊 QO 排除轉 span：同上（舊 quote 即全段）
// - zhugeke-excl-026（:46 全段）舊 QO 排除轉 span：同上（舊 quote 即全段）
// 四段皆《濮陽興傳》正文單塊（split_blocks 實查：:43 113 字 6 句、:44 78 字 3 句、
// :45 25 字 2 句、:46 95 字 4 句），段內零「恪」提及，整段排除。
// 索引皆以 node 實查為準；from/through 皆以底本切片取，勿手抄。
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");
const reviewPath = path.join(root, "data", "person-second-review.json");
const srcPath = path.join(root, "data", "sources", "a04-064.json");

const data = JSON.parse(fs.readFileSync(reviewPath, "utf8"));
const person = data.people.find((x) => x.id === "p0246");
if (!person) throw new Error("p0246 not found");
const src = JSON.parse(fs.readFileSync(srcPath, "utf8"));
const para = (i) => src.paragraphs[i];

// 末句：自段末往前第二個句號之後起算（含段末句號）
function lastSentence(text) {
  const idx = text.lastIndexOf("。", text.length - 2);
  if (idx === -1) return text;
  return text.slice(idx + 1);
}

const CIT_PUYANG = "《三國志·吳書十九 諸葛滕二孫濮陽傳第十九 濮陽興傳》";

function convertToSpan(id, paragraph, citation) {
  const e = person.exclusions.find((x) => x.id === id);
  if (!e) throw new Error(id + " not found");
  if (e.paragraph !== paragraph) throw new Error(id + " paragraph mismatch: " + e.paragraph);
  if (!("term" in e)) throw new Error(id + " has no term (already converted?)");
  if ("from" in e || "through" in e) throw new Error(id + " already has span");
  const text = para(paragraph);
  if (!text.startsWith(e.quote)) throw new Error(id + " old quote is not a prefix of paragraph");
  if (text.includes("恪")) throw new Error(id + " paragraph mentions 恪, re-examine");
  delete e.term;
  e.quote = text;
  // reason 保留原意不動（轉 span 由提交信息記錄，沿 batch21/22 例）
  e.from = text;
  e.through = lastSentence(text);
  e.citation = citation;
  return e;
}

convertToSpan("zhugeke-excl-023", 43, CIT_PUYANG);
convertToSpan("zhugeke-excl-024", 44, CIT_PUYANG);
convertToSpan("zhugeke-excl-025", 45, CIT_PUYANG);
convertToSpan("zhugeke-excl-026", 46, CIT_PUYANG);

fs.writeFileSync(reviewPath, JSON.stringify(data, null, 2) + "\n", "utf8");
console.log("done. excerpts:", person.excerpts.length, "exclusions:", person.exclusions.length);
