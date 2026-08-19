interface Book{
   pages:number;
   coverColor:string;
   type: "Math" | "English";
   giveDetails():string;
}

class MyBook implements Book {
  pages:number;
  coverColor:string;
  type: Book["type"];

  constructor(pages:number,coverColor:string,type:Book["type"]){
    this.pages = pages;
    this.coverColor = coverColor;
    this.type = type;
  }
  giveDetails():string{
    return `Pages ${this.pages} \n CoverColor  ${this.coverColor}  \n type  ${this.type}`;
  }
}

const myBook1 = new MyBook(2,"Red","Math");
console.log(myBook1.giveDetails())
