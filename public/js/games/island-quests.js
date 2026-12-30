// What happens in the dice adventures at Goblin Bros. The rules are in island-dice.js.
// Each hero adds to their rolls, in this order: brave, sneaky, kind.
export const HEROES = {
  knight: ['Knight', 'Brave. Loud in hallways.', [5, 0, 2]],
  burglar: ['Burglar', 'Sneaky. Returns everything, usually.', [2, 5, 0]],
  bard: ['Bard', 'Kind. Has a song about it.', [0, 2, 5]],
};
export const WAYS = ['brave', 'sneaky', 'kind'];

// The dice you can collect: a name and a color.
export const DICE = { cherry: ['Cherry', '#b8323a'], river: ['River', '#245a92'], redwood: ['Redwood', '#1c6f5e'], grape: ['Grape', '#6f4fa8'], midnight: ['Midnight', '#17293a'], pumpkin: ['Pumpkin', '#b0561a'] };

// Everyone you can meet: a picture, a name, what is going on, and a brave, a sneaky and a kind way to deal with it.
// Each way is what you do, the total it takes on a 20-sided die, and what happens if it works and if it doesn't.
export const MEETINGS = [
  { pic: 'goblin', name: 'The toll goblin', text: 'A goblin has put a rope across the hallway. The sign says “One coin, or one good reason.”', ways: [
    ['Step over the rope', 13, 'It was four inches off the ground. The goblin is impressed anyway.', 'You trip on it. It was four inches off the ground.'],
    ['Say you already paid', 12, 'The goblin checks the list. The list is a drawing of a horse. You’re on it.', 'The goblin asks for the receipt. You don’t have the receipt.'],
    ['Compliment the rope', 11, 'Nobody has ever noticed the rope. You go through for free.', 'You call it string. The goblin will need a minute.']] },
  { pic: 'slime', name: 'A slime', text: 'Something green and wobbly fills the corridor. It seems to be humming.', ways: [
    ['Charge straight through', 12, 'You come out the other side clean. Cleaner than before, really.', 'You’re in the slime now. It keeps humming.'],
    ['Tiptoe along the wall', 13, 'It doesn’t notice. It has no eyes, so this was always likely.', 'You step on the only squeaky stone in the building.'],
    ['Hum along', 11, 'You take the low part. It’s beautiful. The slime moves over.', 'Wrong key. The slime knows.']] },
  { pic: 'chest', name: 'A treasure chest', text: 'A treasure chest sits in the middle of the room. It’s breathing.', ways: [
    ['Open it anyway', 14, 'It yawns. You take the gold from under its tongue.', 'It bites your sleeve. It would like to keep the sleeve.'],
    ['Pick the lock from far away', 11, 'You use a very long stick. The chest never finds out who did it.', 'It eats the stick. It looks at you as if there might be more stick.'],
    ['Offer it a sandwich', 12, 'It has only ever been fed gold. This changes everything.', 'It doesn’t like pickles. Now you know.']] },
  { pic: 'ghost', name: 'The ghost librarian', text: 'A ghost floats over the desk. Your library book is three hundred years late.', ways: [
    ['Admit it', 11, 'Nobody has ever just admitted it. The fine is forgiven.', 'The fine is four million coins. You agree on a payment plan.'],
    ['Slip it back on the shelf', 12, 'It was there the whole time. That’s your story.', 'You put it in the wrong section. The ghost gasps.'],
    ['Ask what they’re reading', 13, 'Two hours later you have six recommendations and a shortcut.', 'They tell you the ending. Of all the books.']] },
  { pic: 'mushroom', name: 'A very large mushroom', text: 'A mushroom the size of a bus shelter blocks the path. It says it was here first.', ways: [
    ['Climb over it', 12, 'Great view from up there. You wave to nobody.', 'It’s slippery. You slide down slowly, keeping eye contact.'],
    ['Crawl under it', 11, 'Nice and dry under there. You almost stay.', 'Someone lives under there. You apologize to the snail.'],
    ['Agree that it was', 13, 'That’s all it wanted. It leans to one side.', 'It wants that in writing. It takes a while.']] },
  { pic: 'skeleton', name: 'The skeleton band', text: 'Four skeletons are rehearsing. Their drummer lost an arm. Not in a fight. They just can’t find it.', ways: [
    ['Play the drums yourself', 13, 'You keep time. Mostly. They ask for your number.', 'You drop a stick. It wasn’t a stick.'],
    ['Look for the arm', 11, 'It was in the trombone. It’s always in the trombone.', 'You find an arm. It’s the singer’s. Now there are two problems.'],
    ['Clap at the end', 12, 'Their first applause since 1406. They let you through the stage door.', 'That wasn’t the end. It was a dramatic pause.']] },
  { pic: 'riddledoor', name: 'A door with a face', text: '“Answer my riddle,” says the door. “What has keys but opens nothing?”', ways: [
    ['Just push', 14, 'It was open. The door asks you not to tell the other doors.', 'It says pull. It has said pull this whole time.'],
    ['Say “a piano”', 11, 'The door sighs and opens. Everybody says piano.', 'It’s a trick door. Today’s answer was “a map of Florida.”'],
    ['Ask it a riddle back', 12, 'Nobody ever asks the door. It’s so happy that it swings open.', 'You forget the ending. The door waits. You both wait.']] },
  { pic: 'troll', name: 'The bridge troll', text: 'A troll sits by a bridge with a clipboard. “Purpose of your visit?”', ways: [
    ['Say “Adventure!”', 11, 'The troll stamps your hand. The stamp is a small duck.', 'There’s no box for adventure. There’s a form for a new box.'],
    ['Walk behind a goat', 12, 'The goat has a pass. You look like you’re with the goat.', 'The goat points at you. You didn’t know goats could.'],
    ['Ask how the troll’s day is', 13, 'Long. It has been long. You’re waved across.', 'It’s a long answer. You miss lunch.']] },
];
// The last room. These are harder.
export const LAST = [
  { pic: 'dragon', name: 'The dragon', text: 'At the bottom of the stairs, a dragon sleeps on a pile of gold. One eye opens. “I’m not asleep. I was thinking.”', ways: [
    ['Challenge it to a duel', 14, 'It picks thumb wrestling. It doesn’t have thumbs. You win.', 'It picks staring. It doesn’t blink. It has never blinked.'],
    ['Take one coin', 14, 'It counts every night. Tonight it loses count. Tonight is your night.', '“Eleven thousand and six,” it says. “There were eleven thousand and seven.”'],
    ['Say the cave looks nice', 14, 'It just redecorated. You leave with gold and a candle.', '“Compared to what?” it asks. You don’t have a good answer.']] },
  { pic: 'goblinking', name: 'The Goblin King', text: 'The Goblin King sits on a throne made of chairs. “Kneel,” he says. “Or don’t. I can’t see over this table.”', ways: [
    ['Refuse to kneel', 13, 'He respects that. He respects it so much that he gives you a chair.', 'He couldn’t tell. You refuse again, louder. Now it’s awkward.'],
    ['Swap the crown for a hat', 15, 'He likes the hat more. Everyone agrees it’s a good hat.', 'The crown is glued on. You learn this slowly.'],
    ['Ask him to join your group', 14, 'He has waited years for somebody to ask. He brings snacks.', 'He says he’ll check his calendar. He doesn’t have a calendar.']] },
  { pic: 'wizard', name: 'The wizard', text: 'A wizard blocks the last door. “None shall pass until I find my glasses.” They’re on his head.', ways: [
    ['Tell him', 13, 'There’s a long silence. “Correct,” he says. “That was the test.”', 'He says he knew that. He turns your shoes into bread.'],
    ['Sneak by while he looks', 14, 'He’s looking behind a curtain. You’re through the door.', 'He bumps into you. He thinks you’re a coat rack. You are one, briefly.'],
    ['Help him look', 15, 'You find them right away. You let him find them himself.', 'You find eleven other pairs. None of them are the ones.']] },
];
