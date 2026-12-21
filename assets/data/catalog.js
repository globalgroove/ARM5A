/* CATALOGUE ENTRIES  -  edit here. The Catalog page and the site search read this file.
   One line per entry, in this order of fields (keep the quotation marks and the commas at line ends):
     code     : catalogue number, e.g. "ARM-003". Releases and items share one numbering
     artist   : author or group
     title    : title of the work
     type     : "Release" or "Item"
     format   : e.g. "Zine", "Cassette", "Print"
     year     : "2025"
     price    : number only, in euros, e.g. "12"
     status   : "available", "preorder" or "sold out"
     listen   : link to hear it (optional)
     cover    : picture, relative to the site root, e.g. "assets/img/catalog/arm-001.jpg". Square. "" = a plain square with the number
     featured : true or false
     text     : short description (optional)
*/
const CATALOG = [
  { code: "ARM-001", artist: "Rui Almeida, Ricardo Coelho", title: "Bráulio e o Mundo dos Homens", type: "Item", format: "Comic book", year: "2024", price: "15", status: "available", listen: "", cover: "assets/img/catalog/arm-001.jpg", featured: false, text: "Comic book." },
  { code: "ARM-002", artist: "seezek", title: "Warlords", type: "Item", format: "Zine", year: "2024", price: "10", status: "available", listen: "", cover: "assets/img/catalog/arm-002.jpg", featured: false, text: "Zine, colour." },
];
