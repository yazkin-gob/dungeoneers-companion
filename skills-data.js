/* ============================================================================
   DUNGEONEERS COMPANION — Premade Skill Database
   Cleaned against the Core Rulebook skills chapter (pp. 45–70).

   Rank Up format: rankUps is an array of options. Each time a skill Ranks Up,
   the player chooses ONE option (if there's more than one). Options:
     id       – stable identifier
     name     – short label
     desc     – rules text
     max      – how many times this option can be taken (default 1)
     requires – id of another option that must be taken first (optional)
   ============================================================================ */

const SKILLS_DB = [

/* ------------------------------- GENERAL ------------------------------- */
{id:'s1', name:'Amphibious', category:'General', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'You can swim freely without rolling Might, even in harsh waters. You also gain the ability to breathe underwater.'},

{id:'s2', name:'Clinging', category:'General', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'You can walk or crawl on walls and ceilings. You can stop at any point and stick to the surface without fear of falling, and can move up these surfaces as part of a Move action. You can make a Might roll to break your fall if you are able to grab onto a wall or other solid surface.'},

{id:'s3', name:'Compartment', category:'General', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'You have a compartment on your body, be it magical, metal, or otherwise. You can store objects safely inside without causing discomfort.',
 rankUps:[
   {id:'magic', name:'Magic Compartment', desc:'The compartment becomes [Magic] and you can store up to 1 cubic meter inside it. The weight of the objects do not affect you, but creatures cannot enter this compartment even if they are stored in an object. Anti-magic leaves you unable to store or retrieve objects, and you feel their weight.', max:1},
   {id:'size', name:'+1 Cubic Meter', desc:'Each additional Rank Up after the first increases the size limit by 1 cubic meter.', max:99, requires:'magic'}
 ]},

{id:'s4', name:'Darkvision', category:'General', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'You have the ability to see in total darkness, but only in black and white. You are still affected by magical sources of darkness.',
 rankUps:[{id:'r1', name:'True Darkvision', desc:'You can see in both magical and non-magical darkness.', max:1}]},

{id:'s5', name:'Flight', category:'General', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'You have a means of flight, be it magical or through wings. If you are in a narrow space, you become unable to fly.'},

{id:'s6', name:'Innate Attack', category:'General', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'You have a natural or magical innate attack that you can freely use. When selecting this skill, choose [Magic] or Non-magic. This attack has a range of Adjacent, and can be of any one damage type after choosing this skill (Piercing, Bludgeoning, Slashing, Fire, Magic, Frost, Electric, Nature, Poison, Necrotic, Holy, Psychic, Sonic, Force).',
 rankUps:[
   {id:'range', name:'Extend Range', desc:'Increase the range by one category (See page 26).', max:4},
   {id:'cleave', name:'Adjacent Damage', desc:'Deal damage to all creatures Adjacent to your target.', max:1},
   {id:'amp', name:'Focus Amplify', desc:'Gain: Spend 1 Focus to deal an additional 1 damage, up to +2 damage for 2 Focus.', max:1}
 ]},

{id:'s7', name:'Unbreathing', category:'General', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'You do not need to breathe. You are unaffected by lack of air and gases do not affect you unless you voluntarily inhale.'},

/* -------------------------------- SOCIAL ------------------------------- */
{id:'s8', name:'Close Bond', category:'Social', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'Prerequisite: Another companion, NPC, or player must take this skill. You are bonded with another person or creature. You always know how they are feeling, and can sense if they are in danger, lying, hurt, or in need no matter how far away they are.'},

{id:'s9', name:'Wealth', category:'Social', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'You come from a family of wealth, or have accrued wealth before you became an adventurer. You start with an extra 1600 gold, and have ownership of your choice of either a home, large carriage, small ship, or small airship that you have access to when you need it.'},

{id:'s10', name:'Respected', category:'Social', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'Choose an ancestry, location, or society relevant to your campaign. Gain Advantage to Social rolls in regards to your choice. Any location that respects you will offer free food and room at an inn.'},

{id:'s11', name:'Society Member', category:'Social', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'You are part of a society or organization that assists one another with information and simple tasks. You can choose a military, crime syndicate, guild association, mercenary group, or work with your Guild Master to pick a society relevant to your campaign. You can ask favors from the society, but they must be inexpensive, simple, and can be completed quickly. You can always ask your GM if there are any members in the immediate location, but are not guaranteed to have any.'},

/* ----------------------------- AETHERWARDEN ---------------------------- */
{id:'s12', name:'Anti-Magic Zone', category:'Aetherwarden', tags:['Magic','Concentration'], cost:'2 Focus', ap:'3', range:'Short',
 desc:'You can choose an area that you can see, up to a Short distance from you, and create an area of anti-magic. The area it covers cannot exceed a Short distance from you unless you spend an additional 2 Focus to increase the range and area by 1 category, up to a Distant range.',
 rankUps:[{id:'r1', name:'Attached Zone', desc:'You can attach the anti-magic zone to a creature or object when using this skill.', max:1}]},

{id:'s13', name:'Magic Reversal', category:'Aetherwarden', tags:['Magic','Reaction'], cost:'3 Focus', ap:'1', range:'Medium',
 desc:'When you or an ally within range is targeted by a [Magic] skill or magical effect, you may attempt to reverse it. Make an Arcane roll, and on success, the effect is redirected to a new target of your choice within a Medium distance of you. On a Critical Success (roll doubles), you may nullify the magic entirely.'},

{id:'s14', name:'Barrier', category:'Aetherwarden', tags:['Magic','Reaction'], cost:'1 Focus', ap:'1', range:'Short',
 desc:'When a target you can see would take damage, you can make a Reaction to surround them with a barrier. Reduce the damage the target would take by half (rounded up) until the end of that turn.',
 rankUps:[{id:'r1', name:'Shatter & Reflect', desc:'You can shatter the barrier and reflect half the damage the target would take back towards the attacker, but the barrier only lasts for a single attack.', max:1}]},

{id:'s15', name:'Force Wall', category:'Aetherwarden', tags:['Magic','Concentration'], cost:'1 Focus', ap:'1', range:'Short',
 desc:'Create a translucent wall of force that covers a maximum area of 1 cubic meter. This wall prevents all creatures and objects from passing through until it is destroyed. The wall has 1 HP, but can be increased to a maximum of 3 by spending an additional Focus.',
 rankUps:[{id:'r1', name:'Extended Wall', desc:'The wall can occupy up to a Short distance from a target location in a straight line.', max:1}]},

{id:'s16', name:'Zone Of Silence', category:'Aetherwarden', tags:['Magic','Concentration'], cost:'1 Focus', ap:'3', range:'Short',
 desc:'Create a zone of silence in a Very Short distance around a target or target location. All creatures in the area are Silenced, sound cannot be made within or penetrate the zone, and all objects in the area do not make noise.'},

/* ------------------------------- MARKSMAN ------------------------------ */
{id:'s17', name:'Barrage', category:'Marksman', tags:[], cost:'2 Focus', ap:'1', range:'Weapon Range',
 desc:'You make an attack with a ranged weapon, raining from above, dealing damage to all creatures Adjacent to your target.'},

{id:'s18', name:'Hawk Shot', category:'Marksman', tags:[], cost:'1 Focus', ap:null, range:null,
 desc:'Increase the range of your next ranged attack to Distant.'},

{id:'s19', name:'Quick Reloader', category:'Marksman', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'You do not need to spend 1 AP to reload your equipped ranged weapons.'},

{id:'s20', name:'Phantom Shot', category:'Marksman', tags:['Magic'], cost:'1 Focus', ap:'1', range:'Medium',
 desc:'You fire a projectile from your weapon that ignores cover and concealment. Make an Attack roll as if the target were out in the open.'},

{id:'s21', name:'Pin Down', category:'Marksman', tags:['Reaction'], cost:'1 Focus', ap:'2', range:'Weapon Range',
 desc:'Fire your projectile onto the target\u2019s foot, leg, or wing, immediately stopping their movement and preventing them from moving until the start of the next round.'},

{id:'s22', name:'Ricochet', category:'Marksman', tags:[], cost:'2 Focus', ap:'1', range:'Weapon Range',
 desc:'Make an attack with a ranged weapon, but roll at TN 10. If you succeed, your attack hits an additional target and you can make another roll to hit another target, even a previous one. You can continue to roll until you fail.'},

{id:'s23', name:'Double Shot', category:'Marksman', tags:[], cost:'2 Focus', ap:'1', range:'Weapon Range',
 desc:'Make an attack with a ranged weapon, firing two shots simultaneously. The attack deals +2 damage.'},

/* ------------------------------- ASSASSIN ------------------------------ */
{id:'s24', name:'Recall', category:'Assassin', tags:['Reaction'], cost:'2 Focus', ap:'2', range:'Medium',
 desc:'Teleport instantly to an ally target you can see within range. Shadow Clones count as allies for Recall.',
 rankUps:[{id:'r1', name:'Tandem Recall', desc:'You can transport with an ally that is Adjacent to you that you can touch.', max:1}]},

{id:'s25', name:'Cloak Of Shadows', category:'Assassin', tags:['Magic'], cost:'3 Focus', ap:'3', range:'Very Short',
 desc:'Cloak yourself and any designated targets within a Very Short range of you. All creatures within the Cloak of Shadows become Invisible, and cannot be seen. Items they carry or pick up also become invisible. Any creature that leaves the range of Cloak of Shadows becomes visible again until they enter your range again. You can move while this ability is active, and allies can use a Reaction to move with you while within the Cloak of Shadows.'},

{id:'s26', name:'Shadow Clone', category:'Assassin', tags:['Magic'], cost:'Varies', ap:'2', range:'Very Short',
 desc:'Summon a number of Shadow Clones equal to the amount of Focus you spend activating this skill. The shadow clones appear within a Very Short distance from you, and move whenever you move, and attack whenever you attack. Shadow Clones deal no damage and immediately vanish when interacted with or take damage. You can expend Shadow Clones to add a bonus to your Attack, Agility, or Dexterity roll equal to the number expended. Shadow Clones also count as allies for Recall.'},

{id:'s27', name:'Spinning Vorpal Strike', category:'Assassin', tags:[], cost:'1 Focus', ap:'2', range:'Very Short',
 desc:'Make an Attack roll on a target within a Very Short range of you, spinning rapidly with your weapon. You deal an additional +2 damage and land in an unoccupied space Adjacent to your target.'},

{id:'s28', name:'Flashpowder', category:'Assassin', tags:[], cost:null, ap:'2', range:'Adjacent',
 desc:'Throw hidden flashpowder at your target, causing them to become Blinded until the end of the next round. (They cannot see targets past a Very Short range, and make magic and ranged attacks at TN 10.)'},

{id:'s29', name:'Flanking Strike', category:'Assassin', tags:['Reaction'], cost:null, ap:'1', range:'Adjacent',
 desc:'If you and an ally are attacking the same enemy from different sides, you can make a Reaction to attack the target whenever the flanking ally does.'},

/* ------------------------------- TINKERER ------------------------------ */
{id:'s30', name:'Daily Brew', category:'Tinkerer', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'Once per day, choose Help or Harm. Brew a potion that heals for 5 HP when choosing Help, or create a bomb or poison that deals 4 damage when choosing Harm. These creations last until the end of the day or until they are used.',
 rankUps:[{id:'r1', name:'Double Brew', desc:'You can create two Daily Brews each day.', max:1}]},

{id:'s31', name:'Create Golem', category:'Tinkerer', tags:[], cost:null, ap:null, range:null,
 desc:'Spend roughly 1 hour creating a golem out of nearby materials and reduce your maximum Focus by 5 until the next day. The golem can be Tiny, Small, or Medium, has 10 HP, and is immune to Poison damage and attacks and conditions that require a Vitality roll. The golem obeys your commands and has 1 AP each turn, but you can spend your AP to have the golem act. The golem also has the Unbreathing and Rank 2 Compartment skills (See page 45). Only one golem can accompany you in combat at a time.'},

{id:'s32', name:'Craft Project', category:'Tinkerer', tags:[], cost:'Varies', ap:null, range:null,
 desc:'You begin crafting an invention, be it a unique relic that provides a personal anti-magic field, boots that let the wearer walk on water, or even land and water transportation. Spend maximum Focus equal to the type of invention made, which doesn\u2019t recover until the next day. All inventions that are personal take up a slot in your equipment (See page 68). You must rank up this skill to have access to Rank 2 and Rank 3 projects. Rank 1: 2 Focus \u2014 Create a personal, temporary item that can provide light, air, relay sound or speech, perform specific operations in place of the inventor, or has the utility of a mundane item like a ladder or rope. The item lasts until the end of the day. The Guild Master has the final say on what can be made, and if the item is deemed too powerful or breaks the game in unintended ways, the GM can work with you to make something that fits your idea and better works within the game.',
 rankUps:[
   {id:'r2', name:'Rank 2 Projects', desc:'5 Focus \u2014 Create a permanent, personal invention from the Rank 1 list, or create a temporary item that is less mundane and has more unique effects such as immobilize foes for a round, cast magic the inventor knows, fly, and affect creatures in a Very Short distance around the invention. These items take up a Trinket slot.', max:1},
   {id:'r3', name:'Rank 3 Projects', desc:'10 Focus \u2014 Create a permanent invention that matches the lists above, or a temporary vehicle, machine, golem, or gadget that can perform exceptional feats, such as create an anti-magic field, assist in combat (using your AP and TN 10 Attack), provide protection to an ally (half damage of up to two types), alter the nature of an area, or possess intelligence. Temporary inventions last until the end of the day. These items take up a Trinket slot.', max:1, requires:'r2'}
 ]},

/* ------------------------------ MAGISTRATE ----------------------------- */
{id:'s33', name:'Aura Of Authority', category:'Magistrate', tags:['Magic'], cost:'3 Focus', ap:'1', range:'Self',
 desc:'You emit an aura of absolute authority, causing all creatures within a Very Short distance of you to obey one simple, non-harmful command (\u201cDrop your weapon,\u201d \u201cMove aside,\u201d \u201cKneel.\u201d). Humanoids and creatures with greater than 10 Resolve can attempt a Resolve roll to disobey the command, leaving them unaffected.',
 rankUps:[{id:'r1', name:'Widened Aura', desc:'You can spend an additional 1 Focus to increase the range by one category, up to a maximum distance of Far.', max:1}]},

{id:'s34', name:'Enforce Truth', category:'Magistrate', tags:['Concentration'], cost:'1 Focus', ap:'1', range:'Very Short',
 desc:'Make a Resolve roll and target a creature within a Very Short distance from you. On a success, the target is compelled to only speak in truths as long as you maintain concentration on this skill. The target can attempt a Resolve roll once per round to end the skill.'},

{id:'s35', name:'Bear Witness', category:'Magistrate', tags:['Magic','Concentration'], cost:'1 Focus', ap:'2', range:'Very Short',
 desc:'Designate an object, person, or a location no larger than a Short radius as the target of evidence, and then designate a time (a day ago, week ago, minute ago, etc). All creatures that have made contact with the target of evidence within the designated time become outlined with a glow within your vision as long as you concentrate on the skill. You may have the glow become visible for others to see freely. This skill does not reveal invisible creatures nor creatures under cover, and only affects creatures you can naturally see.'},

{id:'s36', name:'Mutual Recognition', category:'Magistrate', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'Once per session, during a Social Encounter, you can choose to have all approaches be seen as effective, and have the targets of the Social Encounter immediately understand your position and recognize your side. Even if the approach would normally be ineffective, it still reduces the target\u2019s Composure by 2.'},

{id:'s37', name:'Trap Redaction', category:'Magistrate', tags:['Magic','Reaction'], cost:'1 Focus', ap:'1', range:'Short',
 desc:'If a trap or glyph were to activate within a Short distance of you, you can use a Reaction to disable the trap for 1 minute, sealing it with a magic circle. You may delay the activation for an additional minute for every additional Focus you spend activating this skill.'},

/* -------------------------------- ORACLE ------------------------------- */
{id:'s38', name:'Detect Magic', category:'Oracle', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'You have the ability to see magic, and can even detect when things are cursed, trapped with glyphs, or when someone uses magic. Magic that you see appears as paint around the world, and you can easily tell what type of magic it is when observing it.'},

{id:'s39', name:'See Invisibility', category:'Oracle', tags:['Magic','Concentration'], cost:'1 Focus', ap:'1', range:null,
 desc:'You or a target you can touch gains the ability to see invisible creatures and objects as long as you maintain concentration. You treat all invisible creatures as if they weren\u2019t invisible, and can even track and attack them normally.'},

{id:'s40', name:'Precognition', category:'Oracle', tags:['Magic','Passive'], cost:null, ap:null, range:null,
 desc:'Once per session, you can ask the Guild Master one question that does not pertain to the past, which they must answer truthfully. This is described as your ability to read into the future using magic, and have the ability to foresee events before they happen.'},

{id:'s41', name:'Retrocognition', category:'Oracle', tags:['Magic','Concentration'], cost:null, ap:null, range:null,
 desc:'Prerequisite: At least 5 minutes of Concentration. Spend at least 5 minutes focusing within a specific location. While focusing, you enter a trance and are able to see previous events within the location, such as within a room, yard, or general area around you. You can see events up to a week ago, and can go back an additional week for every 5 minutes spent. While in this state, you can hear general sounds such as yelling, whispering, and talking. You can see general figures and can make out broad details of people and creatures, such as their ancestry, prominent tails or horns, and general build, but you cannot make out specifics such as scars or jewelry. You can see color, but only in a blurry and blended detail, such as a Faunian wearing white and brown, a red beast with white stripes, or a red curtain getting torn by a dark blue figure.'},

{id:'s42', name:'Scrying', category:'Oracle', tags:['Magic','Concentration'], cost:'3 Focus', ap:'3', range:null,
 desc:'You can observe a creature at any distance, as long as you have an item of great importance to them or a piece of them. If you do not, you can make an Arcane roll with a penalty based on how well you know the target: Not met or known: -10 \u2022 You have heard of them: -8 \u2022 You have met them: -5 \u2022 You are familiar with them: 0. While scrying, you cannot see through your normal vision. If the creature or nearby creatures can detect magic, they immediately know they are being watched and by who. If you or the target are within anti-magic, scrying cannot be activated, and any active scrying is severed.'},

/* ------------------------------ GLYPHSCRIBE ---------------------------- */
{id:'s43', name:'Force Glyph', category:'Glyphscribe', tags:['Magic'], cost:'2 Focus', ap:'2', range:'Short',
 desc:'Inscribe a glyph at the target location and choose a direction. Upon activation, all creatures Adjacent to the glyph are forced a Very Short distance in the chosen direction. If they impact a solid surface, they take 2 damage.'},

{id:'s44', name:'Amplifying Glyph', category:'Glyphscribe', tags:['Magic'], cost:'3 Focus', ap:'2', range:'Short',
 desc:'Inscribe a glyph at a target location that amplifies magic. When activated, all magic within a Very Short distance of the glyph deals an additional +2 damage or heals an additional +2 HP. This glyph persists until the end of the scene.'},

{id:'s45', name:'Stepping Glyph', category:'Glyphscribe', tags:['Magic','Concentration'], cost:'1 Focus', ap:'1', range:'Very Short',
 desc:'Create a series of solid glyphs that can support the weight of a single large creature. These glyphs remain until you end concentration or they are destroyed through a source of damage. As long as you are concentrating, you can continue to make new Stepping Glyphs freely as you move. You can have the glyphs act as stairs, a bridge, or provide footing for smooth surfaces, and can freely float without support.'},

{id:'s46', name:'Infuse Glyph', category:'Glyphscribe', tags:['Magic'], cost:'Varies', ap:'2', range:'Short',
 desc:'Inscribe a glyph at a target location and choose a [Magic] skill you know, spending Focus as if using that skill. When activated, you unleash the skill that was infused into the glyph at the target location. If the skill would require a target, it targets whichever creature is closest to the glyph unless specified on its trigger.'},

{id:'s47', name:'Binding Glyph', category:'Glyphscribe', tags:['Magic'], cost:'2 Focus', ap:'2', range:'Short',
 desc:'Inscribe a glyph at a target location. When activated, all creatures Adjacent to the glyph must succeed a Might roll or become unable to move or attack until the next round. If the creature is flying and fails their Might roll, they fall to the ground Prone (takes 1 AP to get up) and take 2 damage.'},

/* ------------------------------- BERSERKER ----------------------------- */
{id:'s48', name:'Rage Unleashed', category:'Berserker', tags:[], cost:'2 Focus', ap:'1', range:'Self',
 desc:'Enter a state of rage until the end of the scene. While raging, you deal +2 melee damage but take +1 damage from all sources, and you cannot concentrate on skills.',
 rankUps:[{id:'r1', name:'Burning Release', desc:'You can end the rage early using 1 AP and unleash your built up energy, dealing 2 Fire damage to all creatures Adjacent to you.', max:1}]},

{id:'s49', name:'Reckless Swing', category:'Berserker', tags:[], cost:'1 Focus', ap:'1', range:'Adjacent',
 desc:'Make an Attack roll with Advantage, but all attacks against you until the start of the next round also have Advantage.'},

{id:'s50', name:'Whirlwind Assault', category:'Berserker', tags:[], cost:'2 Focus', ap:'2', range:'Adjacent',
 desc:'Spin with your weapon and make an Attack roll, striking all enemies Adjacent to you. Each enemy takes +1 damage.',
 rankUps:[{id:'r1', name:'Moving Whirlwind', desc:'You may move a Very Short distance before or after the spin.', max:1}]},

{id:'s51', name:'Unstoppable Charge', category:'Berserker', tags:[], cost:'2 Focus', ap:'2', range:'Short',
 desc:'Move in a straight line up to a Short distance, pushing through enemies. Each enemy you pass Adjacent to takes 2 damage and must make a Might roll or be knocked Prone.'},

{id:'s52', name:'Skullsplitter', category:'Berserker', tags:[], cost:'3 Focus', ap:'2', range:'Adjacent',
 desc:'Make an Attack roll to perform a devastating overhead strike. The attack deals an additional +3 damage, and if the target is reduced to 0 HP, you regain 1 Focus.'},

{id:'s53', name:"Fury's Tribute", category:'Berserker', tags:[], cost:null, ap:'1', range:'Self',
 desc:'Deal any amount of damage to yourself and gain an equal amount of Focus.'},

/* ------------------------------ NECROMANCER ---------------------------- */
{id:'s54', name:'On Hordes And Summoning', category:'Necromancer', tags:[], cost:null, ap:null, range:null,
 desc:'Rules reference (not a purchasable skill): Necromancers are skilled at raising various forms of undead minions to do their bidding, but having too many on the battlefield can slow down the game and make it unbalanced. If the Necromancer wishes to bring in more than one undead minion into a fight, it becomes a Horde. Horde HP is equal to the horde size to a maximum of 15 HP, and for each 1 damage the Horde takes, it removes an undead from the Horde. Hordes also gain bonus damage equal to half their HP, to a maximum of +4. Horde size is equal to the number of undead, taking up a space and the Adjacent area around it with 2\u20135 undead, and a Very Short area with 6+ undead. Each turn, you can spend 1 AP and add up to 3 of your undead to your Horde to recover its HP. You can only actively command 1 Horde and 1 Companion (Tame, Undead, summon, etc) in combat at a time. See page 27 for more details on companion rules.'},

{id:'s55', name:'Life Drain', category:'Necromancer', tags:['Magic'], cost:'2 Focus', ap:'2', range:'Short',
 desc:'Target creature within a Short distance is dealt 2 Necrotic damage, and you or another target creature in range is healed for 2 HP.'},

{id:'s56', name:'Raise Skeleton', category:'Necromancer', tags:['Magic'], cost:'4 Focus', ap:'2', range:'Short',
 desc:'Summon a mindless skeleton from nearby remains. The skeleton has 6 HP, 1 AP, and has the Unbreathing and Dark Vision skills. It lasts until destroyed or dismissed and obeys simple commands to the best of their ability, though they lack problem solving skills and cannot solve puzzles or speak.',
 rankUps:[
   {id:'r2', name:'Pure Necrotic Raising', desc:'You can use Raise Skeleton without remains, creating them out of pure necrotic magic instead. You can also raise skeleton archers, with an attack range of Short.', max:1},
   {id:'dretch', name:'Servant Of Dretch', desc:'You can raise the bodies of recently fallen creatures, trapping their souls in their undead corpses. Undead raised this way have no more than your maximum HP if it was higher, retain all abilities and stats, and can follow complex commands. If the creature was intelligent, the undead is intelligent, can speak its original languages, and retains a fragment of its personality but is twisted by torment. This is considered an evil act, and is looked down upon by most people. The Guild can revoke those that use this of their status and label them as a danger to society.', max:1}
 ]},

{id:'s57', name:'Bone Armor', category:'Necromancer', tags:['Magic','Concentration'], cost:'4 Focus', ap:'1', range:'Self',
 desc:'Surround yourself with jagged bone fragments. The armor absorbs up to 2 attacks you would take before being destroyed. If an enemy hits you with an Adjacent attack, they take 1 damage.'},

{id:'s58', name:'Death Nova', category:'Necromancer', tags:['Magic'], cost:'3 Focus', ap:'2', range:'Self',
 desc:'Release a burst of necrotic energy. All creatures within a Very Short radius take 3 Necrotic damage, but undead you control are unaffected.'},

{id:'s59', name:'Army Of Bones', category:'Necromancer', tags:['Magic'], cost:'5 Focus', ap:'3', range:'Short',
 desc:'Summon up to 3 skeletons you control or from nearby remains to aid you in combat. Each has 6 HP, 1 AP, and has the Unbreathing and Dark Vision skills and lasts until destroyed or dismissed. If you have the Rank 2 Raise Skeleton skill, you do not need a corpse.',
 rankUps:[{id:'r1', name:'Skeletal Knight', desc:'You may instead summon 1 Skeletal Knight from among those you control or nearby remains. It has 10 HP, 2 AP, and 15 Attack. If you have the Rank 2 Raise Skeleton skill, you do not need a corpse.', max:1}]},

{id:'s60', name:'Howl Of Terror', category:'Necromancer', tags:['Magic','Reaction'], cost:'1 Focus', ap:'2', range:'Medium',
 desc:'Summon the image of a ghostly apparition that shrieks at a target within range. The target must roll Resolve or be unable to approach your general direction until the end of the round.'},

{id:'s61', name:'Corpse Explosion', category:'Necromancer', tags:['Magic'], cost:'1 Focus', ap:'1', range:'Medium',
 desc:'Target a corpse or one of your undead. It explodes with necrotic energy, dealing 2 Necrotic damage to all creatures in a Very Short radius.'},

/* ------------------------------- SENTINEL ------------------------------ */
{id:'s62', name:'Taunt', category:'Sentinel', tags:['Reaction'], cost:'2 Focus', ap:'1', range:'Short',
 desc:'Taunt a target creature in range. Until the end of the round, that creature must prioritize attacking you if it takes action. If it attacks anyone other than you, it takes 2 Psychic damage.',
 rankUps:[{id:'r1', name:'Mass Taunt', desc:'You can affect all enemies in a Very Short radius around you instead.', max:1}]},

{id:'s63', name:'Cover Move', category:'Sentinel', tags:['Reaction'], cost:'1 Focus', ap:'1', range:'Short',
 desc:'When an enemy targets an ally within range, you may move Adjacent to that ally and become the new target of the attack.'},

{id:'s64', name:'Bulwark Stance', category:'Sentinel', tags:[], cost:'1 Focus', ap:'1', range:'Self',
 desc:'Until the start of the next round, you take half damage from the first attack that hits you (rounded down). Allies Adjacent to you also gain this benefit.'},

{id:'s65', name:'Stand Watch', category:'Sentinel', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'Once per session, if you or your party were to get ambushed or discovered during stealth, you can sense it moments before it happens. The ambush is unsuccessful or your allies can attempt an additional Agility roll to hide from being discovered.'},

{id:'s66', name:'Aura Of Courage', category:'Sentinel', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'You emit an aura that encourages and empowers your allies\u2019 resolve. All allies in a Very Short radius around you have Advantage on all Resolve rolls.'},

{id:'s67', name:'Zone Of Control', category:'Sentinel', tags:['Magic','Concentration'], cost:'2 Focus', ap:'2', range:'Self',
 desc:'You emit an aura within a Very Short radius around you. Enemies that attempt to move out of the aura must make a Resolve roll or be stopped in place.'},

{id:'s68', name:'Hold The Line', category:'Sentinel', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'Enemies that attempt to enter or leave the area Adjacent to you must succeed a Might roll or have their movement reduced to 0 for the rest of the round.'},

{id:'s69', name:'Iron Skin', category:'Sentinel', tags:['Reaction'], cost:'3 Focus', ap:'1', range:'Self',
 desc:'You harden your skin and gain +2 Armor until the end of the round. This armor is not added to existing armor, but replaces it if it\u2019s a higher value.'},

{id:'s70', name:'Unyielding', category:'Sentinel', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'When you would first fail your Vitality roll while at 0 HP, you can instead regain 1 HP and continue fighting.'},

/* --------------------------------- TAMER ------------------------------- */
{id:'s71', name:'Form Bond', category:'Tamer', tags:['Magic'], cost:'3 Focus', ap:'1', range:'Short',
 desc:'Attempt to tame a weakened or willing non-humanoid creature. Make a Resolve roll at TN 10, with an automatic success if the creature is willing. On a success, the creature is marked with a glowing seal on their body and is added to your Stable as a companion. You can have up to 3 creatures in your Stable at once, and if any of your companions die, they return to the Stable to regenerate and recover, and cannot be summoned until the next adventuring day. Companions tamed this way retain all of their abilities and obey your commands. If their maximum HP would be greater than yours, it is reduced to equal your maximum HP, and increases as yours does until it reaches its original HP. Activating the abilities and reactions of your companion costs 2 Focus. You may only have one companion in combat with you at a time. See page 27 for additional companion rules.'},

{id:'s72', name:'Protective Instinct', category:'Tamer', tags:['Reaction'], cost:'1 Focus', ap:'1', range:'Very Short',
 desc:'When an ally within a Very Short range is attacked, your companion may jump to an Adjacent space next to that ally and take the damage instead.'},

{id:'s73', name:'Wild Empathy', category:'Tamer', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'You can communicate basic emotions and intentions to non-humanoid creatures, and can make Social rolls against them to calm, guide, or frighten them.',
 rankUps:[{id:'r1', name:'Beast Speech', desc:'You can speak to non-humanoid creatures and understand them, and they can understand you. Even unintelligent creatures are able to provide single-word feelings such as \u201cHungry\u201d and \u201cFear\u201d towards you.', max:1}]},

{id:'s74', name:'Shared Pain', category:'Tamer', tags:['Magic','Reaction'], cost:null, ap:'1', range:'Self',
 desc:'If you or your companion would take damage, you can instead split the damage between you and your companion equally, with the original target taking the higher amount on odd damage.'},

{id:'s75', name:'Dual Summon', category:'Tamer', tags:[], cost:'5 Focus', ap:'3', range:'Very Short',
 desc:'Briefly summon the other two creatures from your Stable. Each can take 6 damage before being sent back into the Aether.'},

{id:'s76', name:'Pack Tactics', category:'Tamer', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'When your companion attacks the same target you have in a round, they deal an additional +1 damage.'},

/* ----------------------------- ELEMENTALIST ---------------------------- */
{id:'s77', name:'Elemental Attunement', category:'Elementalist', tags:['Magic','Passive'], cost:null, ap:null, range:null,
 desc:'Choose between fire, water, earth, and air. You gain the ability to manipulate the chosen element. Water can also be frozen or melted, fire can ignite and snuff flames, earth can soften or harden the ground, and air can change the direction of wind in the area or create electric sparks. You can manipulate your chosen element in small, non-combat ways (ignite candles, shape water, shift rocks, chill drinks, etc) freely. The act of controlling your element is magical in nature, but the effects you produce are not magical and are unaffected by anti-magic. To manipulate your element in more impactful ways, you must have the proper Rank in the chosen element and expend Focus: Rank 2 (1 AP, 2 Focus) \u2014 conjure your element from nothing, target a single creature or object within a Short range, apply small-scale effects (push/pull a Very Short distance, raise walls, deflect an attack, immobilize/burn/freeze with a roll to break free), deal 2 damage on attacks without a roll. Rank 3 (2 AP, 4 Focus) \u2014 forceful effects in a Very Short radius, target multiple creatures within a Medium range (wall of flame, shift wind for Advantage on Dexterity and Agility rolls, mud to slow foes, +3 Armor from earth or ice), deal 4 damage split among targets without a roll. Rank 4 (2 AP, 6 Focus) \u2014 affect a Short radius, target multiple creatures within a Far range, greatly manipulate your element (force flying enemies Prone, collapse a tunnel, freeze a pond, engulf a Short radius in flame), deal 6 damage split among targets. Rank 5 (3 AP, 10 Focus) \u2014 affect the entire battlefield (flame cyclone, part a lake, hurricane, lightning storm, blizzard, flood), deal 15 damage split among targets. If you inhibit or apply an effect, the target can spend 1 AP on their turn to make a fitting roll (designated by the GM) to remove it.',
 rankUps:[
   {id:'mastery', name:'Element Mastery +1 Rank', desc:'Increase your mastery of a chosen element by one rank (up to Rank 5 per element), gaining the abilities from the rank list for that element.', max:16},
   {id:'newelem', name:'Attune New Element', desc:'Choose a new element to attune to at Rank 1.', max:3}
 ]},

/* ------------------------------ FORMWEAVER ----------------------------- */
{id:'s78', name:'Familiar Form', category:'Formweaver', tags:[], cost:'1 Focus', ap:'1', range:'Self',
 desc:'Choose a beast form you are familiar with when taking this skill. It can be any creature your adventurer would have seen or is familiar with in some way. Using this skill swaps you into your chosen form until you choose to swap back. You cannot speak outside of the Wild Empathy skill, use [Magic] skills, or use equipment while in this form. Choose two of the following templates that best matches your beast description: Small Form \u2014 your Agility becomes 16, but Might is reduced to 8 if it was higher; you become the size of a bird or small rodent and can squeeze through tiny spaces. Large Form \u2014 your Might becomes 16, but your Agility is reduced to 8 if it was higher; you become the size of a wolf, deer, bear, or other large animal. Unique Travel \u2014 choose wings (fly), claws (burrow), or fins and gills (swim and breathe underwater). Armored Body \u2014 you gain +5 Armor while in this form, but damage taken in this form carries over each time you shift back into it until the end of the scene. Battle Ready \u2014 you gain sharp claws, talons, or fangs; your Attack becomes 16 if it was lower.',
 rankUps:[
   {id:'newform', name:'New Familiar Form', desc:'Gain a new Familiar Form.', max:10},
   {id:'free', name:'Effortless Shift', desc:'You can change into your Familiar form without using Focus.', max:1}
 ]},

{id:'s79', name:'Mutable Flesh', category:'Formweaver', tags:['Magic','Passive'], cost:null, ap:null, range:null,
 desc:'You can alter your body in minor ways at will: change hair, skin, or facial features, grow claws, shift eye color, or stretch and shorten limbs slightly. If you attempt to hide your identity using a Social roll or attempt to blend into a crowd using your Agility roll, you gain Advantage if you use this skill.'},

{id:'s80', name:"Predator's Instinct", category:'Formweaver', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'You have Advantage on Survival rolls to track and identify creatures you are actively hunting. Once per scene, gain Advantage on a Might, Mind, or Agility roll made against a creature you are hunting.'},

{id:'s81', name:'Trace Form', category:'Formweaver', tags:['Magic'], cost:'2 Focus', ap:'1', range:'Adjacent',
 desc:'By touching a creature, you copy its physical form. Your size and creature type becomes that of your target, and you gain its traits, reactions, and abilities, but lose access to your own skills until you change back. Unless the form is humanoid, you also lose access to your equipment. This form lasts until you change back or fall unconscious. You can spend an additional 2 Focus and 2 AP to memorize the creature form you are in, allowing you to change into it using Trace Form without needing to make contact with the creature again. You can memorize up to 3 forms this way, and must forget one if you wish to memorize a new form and already have 3 memorized. You can freely change back into your normal form at any time. Activating abilities and reactions while transformed costs 2 Focus.'},

/* ------------------------------- SPELLBLADE ---------------------------- */
{id:'s82', name:'Dual Cast', category:'Spellblade', tags:['Magic'], cost:'5 Focus', ap:'1', range:'Very Short',
 desc:'Choose two [Magic] skills you know that cost 1 AP to activate. You cast both at the same time using Dualcast, using this skill\u2019s Range and Focus cost instead of the original skills\u2019, unless the total Focus cost between the two skills are greater than 5. This skill is unaffected by Overflow Channel.'},

{id:'s83', name:'Spellweave', category:'Spellblade', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'Whenever you use a [Magic] skill, if the next action you take this round would be a melee weapon attack, you deal an additional +2 damage.'},

{id:'s84', name:'Mageguard', category:'Spellblade', tags:['Magic','Reaction'], cost:'3 Focus', ap:'1', range:'Self',
 desc:'When you are hit by an attack from a creature Adjacent to you, reduce the damage by half (minimum 1). The attacker takes 2 Magic damage.'},

{id:'s85', name:'Spellblade Mastery', category:'Spellblade', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'Whenever you alternate between a [Magic] skill and a melee weapon attack in the same round, you gain Advantage on your Attack roll.'},

{id:'s86', name:'Overflow Channel', category:'Spellblade', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'Once per scene, reduce the Focus cost of your next [Magic] skill to 1. This reduction is applied before any additional costs from outside effects or if you can add Focus to amplify the effect of the skill.'},

{id:'s87', name:'Blade Dance', category:'Spellblade', tags:[], cost:'3 Focus', ap:'1', range:'Self',
 desc:'Until the end of the round, you may make one additional melee weapon attack whenever you use a [Magic] skill.'},

/* ----------------------------- WEAPONMASTER ---------------------------- */
{id:'s88', name:'Disarming Blow', category:'Weaponmaster', tags:['Reaction'], cost:'2 Focus', ap:'1', range:'Weapon Range',
 desc:'Make an Attack roll with your weapon. On a hit, the target must succeed a Might roll or drop one weapon or item they are holding, and must spend 1 AP to pick it up.'},

{id:'s89', name:'Piercing Strike', category:'Weaponmaster', tags:[], cost:'2 Focus', ap:'1', range:'Weapon Range',
 desc:'Make an Attack roll with your weapon in an attempt to pierce through the target\u2019s protection. On a hit, deal normal damage but ignore the target\u2019s armor or resistances.',
 rankUps:[{id:'r1', name:'Deep Pierce', desc:'Deal +2 damage when ignoring defenses.', max:1}]},

{id:'s90', name:'Counterattack', category:'Weaponmaster', tags:['Reaction'], cost:'2 Focus', ap:'1', range:'Adjacent',
 desc:'When an Adjacent enemy misses you with an attack, immediately make a weapon attack against them.'},

{id:'s91', name:'Weapon Versatility', category:'Weaponmaster', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'You can swap weapons with 1 AP and do not need to make a Dexterity roll to do so. Once per scene, you can swap weapons for free.',
 rankUps:[{id:'r1', name:'Full Kit Swap', desc:'You can also swap Consumables and Trinkets using this skill.', max:1}]},

{id:'s92', name:'Leaping Strike', category:'Weaponmaster', tags:[], cost:'3 Focus', ap:'1', range:'Short',
 desc:'Leap into the air and land Adjacent to your target and make an Attack roll with your weapon.',
 rankUps:[{id:'r1', name:'Falling Advantage', desc:'Gain Advantage on your Attack roll when using this skill.', max:1}]},

{id:'s93', name:'Wielded Intimidation', category:'Weaponmaster', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'You have Advantage on Social rolls to intimidate when brandishing your weapon, and an effective Intimidation approach during Social Encounters (See page 38) reduces the target\u2019s Composure by an additional 2.'},

/* -------------------------------- DRAGOON ------------------------------ */
{id:'s94', name:'Giant Cutter', category:'Dragoon', tags:[], cost:'2 Focus', ap:'2', range:'Medium',
 desc:'Leap into the air and strike downward with a great force. Make an Attack roll with your weapon. If the target is Large or greater sized, deal +2 damage and ignore their armor or resistances.',
 rankUps:[{id:'r1', name:'Topple', desc:'If the creature is larger than you, it becomes Prone.', max:1}]},

{id:'s95', name:"Kinogre's Leap", category:'Dragoon', tags:[], cost:'3 Focus', ap:'2', range:'Far',
 desc:'Leap up to a Far distance, ignoring terrain and elevation before landing on an unoccupied area.'},

{id:'s96', name:'Colossal Gouge', category:'Dragoon', tags:[], cost:'2 Focus', ap:'2', range:'Very Short',
 desc:'Strike a target within a Very Short distance from you, causing them to bleed for 1 damage each time they take an action until the end of the round. This does not affect Constructs.',
 rankUps:[{id:'r1', name:'Deep Wounds', desc:'The target gains the Deep Wounds condition until the end of the scene, preventing them from recovering HP until cured.', max:1}]},

{id:'s97', name:"Titan Hunter's Instincts", category:'Dragoon', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'When fighting Large or greater sized enemies, you have Advantage on Resolve and Agility rolls against them.'},

{id:'s98', name:"Giant's Bane", category:'Dragoon', tags:['Reaction'], cost:'2 Focus', ap:null, range:null,
 desc:'If you fail a roll against a Large or greater sized creature, including rolls to save from their action, you can spend 2 Focus to roll again. This can only occur once per roll.'},

/* ------------------------------ VOIDRUNNER ----------------------------- */
{id:'s99', name:'Open Rift', category:'Voidrunner', tags:['Magic'], cost:'2 Focus', ap:'2', range:'Short',
 desc:'Create two linked portals the size of a door or smaller within a Medium range of each other. Creatures and objects may move between them as if Adjacent, and projectiles can be shot in one and out the other. The rift lasts 2 rounds. The portals can be placed on walls, ceilings, moving objects, or in the air.',
 rankUps:[{id:'r1', name:'Sustained Rifts', desc:'You can [Concentrate] on the skill to keep the portals up longer, as well as maintain multiple portals through [Concentration] as long as you can concentrate on each skill activation.', max:1}]},

{id:'s100', name:'Voidstep', category:'Voidrunner', tags:['Magic'], cost:'2 Focus', ap:'1', range:'Short',
 desc:'Teleport to an unoccupied space within a Short range that you can see. You may increase the range you can teleport to by one category for every additional Focus you spend on this skill, to a maximum of Distant.',
 rankUps:[{id:'r1', name:'Return Step', desc:'You may use this skill again as a [Reaction] by spending 2 Focus in the same round to return to the place you initially started.', max:1}]},

{id:'s101', name:'Fold Space', category:'Voidrunner', tags:['Magic','Concentration'], cost:'2 Focus', ap:'2', range:'Far',
 desc:'Warp the space around you up to a Far distance. All allies do not need to make a Dexterity roll when making a Move action and moving up to a Far distance, but enemies must make a Dexterity roll when moving further than a Short distance.'},

{id:'s102', name:'Displace', category:'Voidrunner', tags:['Magic'], cost:'2 Focus', ap:'2', range:'Medium',
 desc:'Swap the positions of two targets within a Medium distance from you. Unwilling targets must make a Resolve roll or be forcibly moved. If one fails and one succeeds, you can choose to have the skill fail or move only the target that failed onto an adjacent space next to the other.'},

{id:'s103', name:'Portal Snare', category:'Voidrunner', tags:['Magic'], cost:'2 Focus', ap:'2', range:'Short',
 desc:'Open a portal beneath an enemy that isn\u2019t flying. They fall through and reappear Prone in a space within a Very Short range of their original location, taking 2 damage.'},

{id:'s104', name:'Quick Pocket', category:'Voidrunner', tags:['Magic'], cost:'2 Focus', ap:null, range:null,
 desc:'You can retrieve and swap items that aren\u2019t prepared in your Gear Framework by portaling them to your hand. Retrieving items or equipment this way does not cost AP.'},

/* ------------------------------- HEXWEAVER ----------------------------- */
{id:'s105', name:'Evil Eye', category:'Hexweaver', tags:['Reaction'], cost:'2 Focus', ap:'1', range:'Short',
 desc:'Fix your almost supernatural gaze on a target, causing them to feel uneasy and falter. They suffer Disadvantage on their next roll. Undead and Constructs are unaffected by this skill.'},

{id:'s106', name:'Whispering Fear', category:'Hexweaver', tags:['Magic','Concentration'], cost:'2 Focus', ap:'1', range:'Short',
 desc:'You instill fear within the target, making them feel faint scratches on their skin and whispers of warning. The target must try to avoid a creature you designate (even yourself) until the end of the round that you stop concentrating. If they approach the designated creature, they must roll Resolve or take 2 Psychic damage.'},

{id:'s107', name:'Steal Voice', category:'Hexweaver', tags:['Magic'], cost:'1 Focus', ap:'1', range:'Adjacent',
 desc:'You steal the target\u2019s voice for 1 minute. You learn all their languages, can speak using their voice, and the target can no longer speak or make verbal noises as long as Steal Voice is active. You can spend 5 Focus to steal their voice for an hour.',
 rankUps:[{id:'r1', name:'Silenced Forever', desc:'You can spend 10 Focus to instead steal their voice permanently, or until the curse on them is dispelled.', max:1}]},

{id:'s108', name:'Remove Curse', category:'Hexweaver', tags:[], cost:'10 Focus', ap:null, range:'Adjacent',
 desc:'Spend 1 hour preparing a cleansing ritual and make an Arcane roll. If you succeed, you remove one curse or hex on the target. On a failure, you cannot attempt to remove the hex or curse again until the next day.'},

{id:'s109', name:'Black Mark', category:'Hexweaver', tags:['Magic'], cost:'6 Focus', ap:'3', range:'Short',
 desc:'Curse a target within a Short distance of you with the Black Mark hex. They gain a permanent symbol on their body, and while this curse remains on them, you can use Hexweaver skills and other curses and hexes on them regardless of distance. They can make a Resolve roll to resist each skill, curse, and hex you attempt on them using the Black Mark. You are also considered to have a piece of them while the Black Mark persists for skills such as Scrying.'},

{id:'s110', name:'Create Curse', category:'Hexweaver', tags:['Magic'], cost:'Varies', ap:'3', range:'Very Short',
 desc:'Designate a target within a Very Short distance of you and attempt to curse them. Depending on the type of curse you place, the target may make a Resolve roll to resist the curse, you may need to make an Arcane roll to successfully create it, and the curse may be temporary or permanent. All curses placed on a target last until the end of the day, unless Create Curse is Rank 2 and the user determines they wish to make a permanent curse. Choose the type of curse you are making using the examples below that best fit what it does. Creatures can only carry one curse from you at a time, and you may lift curses you place freely. Minor Curse (1 Focus): a minor or irritating effect with little to no mechanical impact \u2014 changing how they talk, their skin or hair color, food tasting bitter, or sneezing when someone says their name. Moderate Curse (5 Focus): make a successful Arcane roll to place the curse; noticeable hindrances in daily life or mild combat issues \u2014 tongue stutters creating Disadvantage on Social rolls, Composure reduced by half, bad luck automatically failing a roll once per scene, restless sleep forcing Dexterity rolls when moving more than a Short distance. Major Curse (10 Focus): make a successful Arcane roll at a -3 penalty; a severe, life-altering affliction \u2014 a blight that prevents healing, constant pain reducing HP by 2 at the start of each round, an aura of bad luck giving nearby creatures Disadvantage, blindness, muteness, deafness, or a nightmarish visage. The curse does not need to come from the examples above, but must fall within the same line of power as the type being attempted. If the GM determines a curse is too strong or weak for the chosen category, the cost or effect may be adjusted.',
 rankUps:[{id:'r1', name:'Permanent Curse', desc:'(+5 Focus) All curses placed on the target only last until the next day unless the Hexweaver decides to make the curse permanent. Any attempt at a permanent curse costs an additional +5 Focus and the target can make a Resolve roll to resist the curse and only have it last until the next day.', max:1}]},

/* --------------------------------- MONK -------------------------------- */
{id:'s111', name:'Flurry Of Blows', category:'Monk', tags:[], cost:'2 Focus', ap:'2', range:'Adjacent',
 desc:'Strike with blinding speed and make two Attack rolls. If both hit, deal an additional +2 weapon damage; if not, deal normal damage.'},

{id:'s112', name:'Deflecting Touch', category:'Monk', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'Once per scene, reduce the damage from a non-magical ranged attack only targeting you to 0 as you throw it aside.',
 rankUps:[{id:'r1', name:'Magic Deflection', desc:'You may deflect a magical ranged attack. You may also throw the attack back at the user by succeeding a Dexterity roll at TN 10.', max:1}]},

{id:'s113', name:'Iron Body', category:'Monk', tags:[], cost:'2 Focus', ap:'1', range:null,
 desc:'Harden your body using chi, gaining +3 Armor until you take another action (not including Reactions).'},

{id:'s114', name:'Step By The Wind', category:'Monk', tags:[], cost:'1 Focus', ap:'1', range:null,
 desc:'Take a Move action, but enemies cannot make Reactions against this movement, and traps do not activate.'},

{id:'s115', name:'Dragon Kick', category:'Monk', tags:[], cost:'3 Focus', ap:'2', range:'Adjacent',
 desc:'Leap and deliver a devastating kick, knocking the target a Very Short distance and dealing 3 Bludgeoning damage. If the target hits a solid surface, such as a wall, they take an additional 2 damage.',
 rankUps:[{id:'r1', name:'Launching Kick', desc:'You may increase the distance they are moved away by 1 category for every 1 additional Focus you spend.', max:1}]},

{id:'s116', name:'Meditate', category:'Monk', tags:['Concentration'], cost:null, ap:'Varies', range:null,
 desc:'Once per scene, enter a meditative state, becoming unable to do anything but concentrate on your chi. For every AP you spend each turn, you regain that much Focus, and it does not count as taking an action. You may continue to meditate and expend AP to regain Focus each round, but any action you take outside of meditating ends Meditate.'},

{id:'s117', name:'Change Stance', category:'Monk', tags:[], cost:'2 Focus', ap:'1', range:'Self',
 desc:'You enter a specific fighting stance, granting you bonuses depending on the type of stance you take. Choose the stance you enter when activating this skill, which lasts until you change stances, but you may choose to end the stance freely at any time. Crane Stance: You have Advantage on Dexterity and Agility rolls and gain the ability to leap vertically up to a Medium distance without making an Agility roll. While in this stance, your attacks and skills only deal 1 damage, even if the Attack roll would result in more. Damage bonuses from skills still apply. Mountain Stance: You take on the stance of an immovable mountain, becoming unable to be moved forcefully, and all weapon attacks against you are made at a Disadvantage. While in this stance, all Agility and Dexterity rolls are made at TN 10 and you cannot use Evasion. Cobra Stance: Take on a stance resembling a cobra, using the absolute length of your reach to strike foes. All non-[Magic] Adjacent attacks can reach a Very Short distance from you, and you gain Advantage against resisting oncoming poisons and venoms while in this stance.'},

/* ------------------------------- MESMERIST ----------------------------- */
{id:'s118', name:'Create Illusion', category:'Mesmerist', tags:['Magic','Concentration'], cost:'1 Focus', ap:'1', range:'Medium',
 desc:'Create an illusion no larger than a Medium radius centered on a location and choose either sight, sound, smell, or touch. Your illusion manifests that sense in any way you desire, such as sight creating an image of a dragon, sound creating an eerie cackle in the distance, smell creating a sweet scent in the air, or touch causing smooth marble to feel rough as sandpaper. Creatures can make a Mind roll once per scene to disbelieve the illusion, and a failed roll causes them to perceive the illusion as real, such as being unable to move through a wall. The Mind roll gains a -1 penalty for each additional sense used for the same illusion. Creatures that can see magic do not gain a penalty and have Advantage on their Mind roll. You can spend an additional 1 Focus to add an additional sense to the illusion, which lasts as long as you maintain concentration. For example, you can use sight and touch to create an image of an ooze that feels slimy to the touch, or fire that gives off warmth. For touch and sound, you may have the illusion perform actions or make new noise each time you concentrate, and can react to things however you wish for the entirety of the round, such as a dragon moving or bleeding when getting hit, or a voice answering questions when being asked.'},

{id:'s119', name:'Charming Voice', category:'Mesmerist', tags:['Magic','Concentration'], cost:'2 Focus', ap:'1', range:'Short',
 desc:'A target creature within a Short distance of you becomes enthralled by you. They regard you and your party as allies and become friendly towards you, though any hostile or threatening actions that would see them or their allies as being endangered immediately ends the effect. While enthralled, the target believes every word as true and faithful, and will go out of their way to fulfill any favors as long as they are simple, inexpensive, and can be completed quickly. They will not, however, expose details or perform tasks they normally wouldn\u2019t do for others such as telling a friend their boss\u2019s weakness, giving up their own weapon or wealth, or fighting their other allies.',
 rankUps:[{id:'r1', name:'Enthralling Argument', desc:'This skill can be used during a Social Encounter to reduce the target\u2019s Composure to 0, but costs 4 Focus.', max:1}]},

{id:'s120', name:'Inspire Confidence', category:'Mesmerist', tags:['Passive'], cost:null, ap:null, range:null,
 desc:'Once per scene, you can imbue a target with confidence. This inspiration lasts until the end of the scene, and can be used to gain Advantage on a single roll even after the initial roll results are determined.'},

{id:'s121', name:'Succumb To Isolation', category:'Mesmerist', tags:['Magic','Reaction'], cost:'4 Focus', ap:'1', range:'Medium',
 desc:'Enshroud a target within a Medium range in a dark mist, causing them to become Blind until the end of the round, becoming unable to visually perceive or target anything past a Very Short distance from them, and must make a Dexterity roll whenever they move further than a Very Short distance. Creatures that do not rely on vision or have another means to navigate are unaffected by this skill.'},

{id:'s122', name:'Imbue Frustration', category:'Mesmerist', tags:['Magic'], cost:'2 Focus', ap:'1', range:'Short',
 desc:'Designate a target enemy within a Short distance from you to become enraged. They must spend +1 AP to activate all abilities and skills that do not deal damage, but all other abilities and skills cost 1 AP until the end of the round.'},

{id:'s123', name:'Warped Image', category:'Mesmerist', tags:['Magic','Reaction'], cost:'3 Focus', ap:'2', range:'Medium',
 desc:'Choose a target within a Medium distance to make a Resolve roll. On a failure, designate another creature within range and choose Ally or Enemy. The chosen effect lasts until the end of the round. Ally: The target sees that creature as an ally and will not act hostile towards them, as well as attempt to aid them if they are in need. Enemy: The target sees that creature as an enemy and will treat them as hostile, ignoring their calls to aid and even attack them if close enough.'},

{id:'s124', name:'Chilling Fear', category:'Mesmerist', tags:['Magic','Reaction'], cost:'2 Focus', ap:'1', range:'Medium',
 desc:'Choose a target within a Medium distance; that target must make a Resolve roll. On a failure, designate another creature within range. The designated creature becomes the target\u2019s source of fear, and must immediately move away from that source using a Move action after this skill is used.',
 rankUps:[{id:'r1', name:'Mass Terror', desc:'You may spend 4 Focus instead to have all creatures within a Very Short distance of a designated target succeed a Resolve roll or be forced to immediately move away from the target after this skill is used.', max:1}]}
];
