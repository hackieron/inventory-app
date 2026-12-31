<?php
// Fake people and things for the film. Run by capture.mjs on its own database, never on yours.
require __DIR__.'/clock.php';
use App\Models\{User, Item, Category, Location, Contact};

$person = function ($name, $email) {
    $user = new User;
    $user->forceFill(['name' => $name, 'email' => $email, 'password' => bcrypt('password')])->save();
    return $user;
};
$mara = $person('Mara Santos', 'mara@example.test');
$leo = $person('Leo Cruz', 'leo@example.test');
foreach ([[$mara, $leo], [$leo, $mara]] as [$one, $other]) {
    (new Contact)->forceFill(['user_id' => $one->id, 'contact_user_id' => $other->id, 'name' => $other->name, 'email' => $other->email])->save();
}
$category = $place = [];
$n = 0;
$add = function ($owner, $name, $kind, $where, $shared = false) use (&$category, &$place, &$n) {
    $category[$kind] ??= Category::create(['name' => $kind]);
    $place[$where] ??= Location::create(['name' => $where, 'address' => 'Quezon City']);
    // The app lists the newest first, and that order is also who stands where in the room.
    $made = now()->subDays(60)->subMinutes($n++);
    (new Item)->forceFill([
        'user_id' => $owner->id, 'name' => $name, 'category_id' => $category[$kind]->id, 'location_id' => $place[$where]->id,
        'status' => 'stored', 'is_borrowable' => $shared, 'purchase_date' => '2026-03-14', 'created_at' => $made, 'updated_at' => $made,
    ])->save();
};
$add($mara, 'Kamera', 'Electronics', 'Aparador');
$add($mara, 'Headphones', 'Electronics', 'Aparador');
$add($mara, 'Tumbler', 'Kitchen', 'Aparador');
$add($mara, 'Mga libro', 'Books', 'Aparador');
$add($mara, 'Controller', 'Games', 'Aparador');
$add($mara, 'Laptop', 'Electronics', 'Kwarto');
$add($mara, 'Projector', 'Electronics', 'Kwarto', true);
$add($mara, 'Gitara', 'Music', 'Kwarto', true);
$add($mara, 'Backpack', 'Travel', 'Kwarto');
$add($mara, 'Toolbox', 'Tools', 'Bodega', true);
$add($mara, 'Barena', 'Tools', 'Bodega', true);
$add($mara, 'Christmas decor', 'Decor', 'Bodega');
$add($mara, 'Tent', 'Outdoors', 'Bodega', true);
$add($leo, 'Stand mixer', 'Kitchen', 'Kusina', true);
echo 'SEEDED';
