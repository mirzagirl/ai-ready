// Defination:
//  A constructor is a special method that runs automatically when an object is created. It initializes the object's properties.
// Abstraction means showing essential features while hiding implementation details.
 constructor(name: string) {
   this.name = name;
 }

//
abstract class Animal {
  name: string;

   constructor(name: string) {
     this.name = name;
   }

  abstract voiceNote():void;
  sleep(){
    console.log(`${this.name} is sleeping`);
  }
}

class Cat extends Animal{
  voiceNote():void{
    console.log(`${this.name} is meowing`);
  }
}

class Dog extends Animal{
  voiceNote():void{
    console.log(`${this.name} is barking`);
  }
}

const cat1 = new Cat("Zaki");
cat1.voiceNote();
const dog1 = new Dog("Dogesh");
dog1.voiceNote();
