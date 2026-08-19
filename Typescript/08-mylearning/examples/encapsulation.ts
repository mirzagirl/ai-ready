// Encapsulation
// Encapsulation means keeping an object’s data protected inside a class
// and controlling access to it through public methods.
class Account{
  private balance:number;
  constructor(
      ownerName: string,
      initialBalance: number
    ) {
      this.balance = initialBalance;
    }

  getBal():number {return this.balance;}
  setBal(bal:number){this.balance=bal;}
}
let myAccount = new Account("Alina",1000);
myAccount.setBal(2);
console.log(myAccount.getBal());
