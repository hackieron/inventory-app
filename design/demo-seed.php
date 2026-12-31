<?php
use App\Models\{User,Item,Category,Location,Contact,Borrowing,BorrowingRequest};
$mk=function($n,$e){$u=User::where('email',$e)->first()??new User;$u->forceFill(['name'=>$n,'email'=>$e,'password'=>bcrypt('password')])->save();return $u;};
$a=$mk('Mara Santos','mara@example.test');$b=$mk('Leo Cruz','leo@example.test');$c=$mk('Ivy Tan','ivy@example.test');
$con=[];foreach([[$a,$b],[$b,$a],[$a,$c],[$c,$a]] as [$x,$y]){$k=new Contact;$k->forceFill(['user_id'=>$x->id,'contact_user_id'=>$y->id,'name'=>$y->name,'email'=>$y->email])->save();$con[$x->id.'-'.$y->id]=$k;}
$cat=[];foreach(['Electronics','Tools','Outdoors','Books','Kitchen'] as $n)$cat[$n]=Category::create(['name'=>$n]);
$loc=[];foreach([['Hall closet',14.5547,121.0244],['Garage shelf',14.5764,121.0851],['Studio desk',14.6091,121.0223]] as [$n,$la,$lo])$loc[]=Location::create(['name'=>$n,'latitude'=>$la,'longitude'=>$lo,'address'=>$n.', Metro Manila']);
$add=function($u,$n,$k,$l,$s='stored',$bo=true)use($cat,$loc){$i=new Item;$i->forceFill(['user_id'=>$u->id,'name'=>$n,'category_id'=>$cat[$k]->id,'location_id'=>$loc[$l]->id,'status'=>$s,'is_borrowable'=>$bo,'serial_number'=>'SN-'.random_int(100000,999999),'purchase_date'=>'2026-03-14','description'=>'Kept in its original case.'])->save();return $i;};
$add($a,'Mirrorless camera','Electronics',2);$dr=$add($a,'Cordless drill','Tools',1,'borrowed');$add($a,'Two-person tent','Outdoors',0);$add($a,'Field guide to birds','Books',2,'stored',false);$add($a,'Stand mixer','Kitchen',0);$add($a,'Laptop','Electronics',2,'stored',false);
$p=$add($b,'Projector','Electronics',0);$add($b,'Hiking backpack','Outdoors',1);$add($c,'Toolbox','Tools',1);
$w=new Borrowing;$w->forceFill(['item_id'=>$dr->id,'contact_id'=>$con[$a->id.'-'.$b->id]->id,'status'=>'borrowed','borrowed_at'=>now()->subDays(4),'expected_return_at'=>now()->addDays(3)])->save();
$first=Item::where('name','Two-person tent')->first();
foreach([[$first,$c,'For the long weekend'],[$p,$a,'Movie night on Saturday']] as [$i,$r,$no]){$q=new BorrowingRequest;$q->forceFill(['item_id'=>$i->id,'requester_id'=>$r->id,'status'=>'pending','expected_return_at'=>now()->addDays(5),'notes'=>$no])->save();}
echo 'TOKEN='.$a->createToken('dev')->plainTextToken;
