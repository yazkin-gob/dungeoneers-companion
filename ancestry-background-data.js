/* ============================================================================
   DUNGEONEERS COMPANION — Ancestry & Background data
   Pulled from the Core Rulebook: Chapter 2, Character Registration.
   ============================================================================ */

/* Each ancestry skill: {name, desc}. Innate skills are gained for free.
   Optional skills cost 1 Skill Point and are only available to that ancestry.
   Faunian instead picks a category and chooses 2 skills from it for free
   (more can be bought with skill points). Half-Blood picks two ancestries
   and one innate skill from each; other innate skills of those two
   ancestries can be bought later, but optional skills are never available. */

const ANCESTRY_DB = [
  {
    name: 'Human',
    features: 'Humanoid · Medium · Up to 60 to 100 years · Languages: Common',
    innate: [
      {name:'Adaptable Talent', desc:'Roll all Rank 10 Talents as if they were Rank 13 instead, even if a disadvantage would have you roll them at Rank 10.'},
      {name:'Town Dweller', desc:'You can make Survival rolls twice and choose the better result while in a town or city.'}
    ],
    optional: [
      {name:'Death-Defiant', desc:'When making Vitality rolls while Defeated, you cannot be reduced below 10 Vitality from the penalty.'}
    ]
  },
  {
    name: 'Goblin',
    features: 'Humanoid · Small · Up to 60 years · Languages: Common, Small-Talk, and choice of Goblin or Tinkertalk',
    innate: [
      {name:'Little Big Personality', desc:'Once per Social roll, you can re-roll a failed roll made towards Small-Folk (Small Humanoids).'},
      {name:'Tinkerer', desc:'If you were to create an item with a Flaw, you can re-roll the Craft roll once per day to remove the Flaw.'}
    ],
    optional: [
      {name:'Scrap Scrounger', desc:'You can spend 30 minutes searching through piles of junk or scrap within an unexplored location and find 1d4 Common crafting materials that reduce the cost of crafting relics or enchantments by 25g each. You can only do this once per location.'}
    ]
  },
  {
    name: 'Oozling',
    features: 'Humanoid Ooze · Small to Medium · Does not die of old age, matures after 20 years · Languages: Common, can speak to Oozes',
    innate: [
      {name:'Formless', desc:'Using 1 AP, you can change your appearance to take the shape of another Small or Medium humanoid. You may also freely change your voice, hair, sex, skin color, add or remove features, and become either Small or Medium. Any extra limbs or body parts the race has are purely cosmetic.'},
      {name:'Ooze Form', desc:'You can freely revert to your ooze form and back. While in your ooze form, you may easily squeeze through tight spaces such as under doors, between cage bars, and out of handcuffs, but you leave behind all of your equipment that normally wouldn\u2019t fit when doing so.'}
    ],
    optional: [
      {name:'Gear Merge', desc:'Your equipment merges into your body and your armor is considered still equipped when in ooze form, and is not lost when squeezing into tight spaces.'}
    ]
  },
  {
    name: 'Gnome',
    features: 'Humanoid · Small · 200 to 300 years · Languages: Common and Small-Talk',
    innate: [
      {name:'Tiny Magic', desc:'[Magic] You can command tiny objects to perform harmless tasks, such as a tea kettle pouring a drink, a pen to write notes, or a feather duster to clean. When the task is complete, the object becomes innate again.'},
      {name:'Magical Cap', desc:'[Magic] You can place a single medium or multiple smaller objects into your hat or retrieve it magically. Objects put into your hat this way vanish into the Aether. If the hat is destroyed, the objects remain in the Aether until you find another hat to replace yours. Magical Cap does not work on creatures or living beings, even if they are inside objects.'}
    ],
    optional: [
      {name:'Well-Mannered', desc:'Humanoids often regard you as harmless and take your opinions in the best light. When making an effective Social Encounter roll, reduce the target\u2019s Composure by 4 instead of 2.'}
    ]
  },
  {
    name: 'Arborian',
    features: 'Plant Humanoid · Small, Medium or Large · Up to 600 years · Languages: Common, Sylvan',
    innate: [
      {name:'Plant-Kin', desc:'You can speak to plants and plant-like creatures, understand their emotions, and make Social rolls towards them. You also know what plant is beneficial or harmful when ingested.'}
    ],
    // Plant-Kin plus a choice of one path skill:
    innateChoice: {
      label: 'Choose one of the following:',
      options: [
        {name:'Everbloom', desc:'You take half damage from Nature attacks, but double damage from Fire attacks. Once per week, you can create a Healing Potion from herbs or fruit grown on your body, healing 5 Health when used.'},
        {name:'Ashbound', desc:'You take half damage from Fire attacks, but double damage from Nature attacks. Once per week, you can shed tough bark from your body that provides 1d4 Common crafting materials that reduce the cost of crafting enchantments or relics by 25g each.'}
      ]
    },
    optional: [
      {name:'Photosynthesis', desc:'You do not need to eat as long as you receive 1 hour of direct sunlight each day.'},
      {name:'Root Network', desc:'You can communicate and identify all plants in a Distant range by rooting yourself into the ground. While in this state, you cannot be forcibly moved or knocked prone, and you cannot make a Move action.'}
    ]
  },
  {
    name: 'Dwarf',
    features: 'Humanoid · Small · Up to 400 years · Languages: Common, Dwarven, and choice of Small-Talk or Tinkertalk',
    innate: [
      {name:'Mountaineer', desc:'While on solid stone in caves, dungeons, and mountains, you can sense the presence of creatures up to a Far distance from you and know their general location.'},
      {name:'Great Craftsman', desc:'When using the Craft Talent to make relics or enchantments for the armor, weapons, or trinket slot, you can roll twice and take the better result.'}
    ],
    optional: [
      {name:'Ore Eater', desc:'You can eat stone, metal, and gems as a source of food. When you consume metals, you reduce the damage you take from attacks by 1 (Minimum 1). Consuming gems lets you imbue your attacks with an element based on their color (Fire for Ruby, Nature for Emerald, Lightning for Sapphire, Frost for Diamond, etc). These elements are added on top of their normal damage type \u2014 for example, adding Fire to a Piercing attack would ignore the target\u2019s damage resistance to Piercing, or deal double damage if the target is weak to Fire. These effects last until you eat again.'}
    ]
  },
  {
    name: 'Faunian',
    features: 'Humanoid · Medium · Up to 60 to 100 years · Languages: Common',
    faunian: true,
    faunianNote: 'Unlike other Ancestries, Faunian skills come from their cursed bloodline that give them animal traits. Choose one category and pick two skills from it. You may gain more by spending skill points. You may also work with your Guild Master to define any other animal traits you might have that are not on the list.',
    categories: {
      Mammalian: [
        {name:'Keen Nose', desc:'You can remember scents and track their source up to a Distant range from you. New sources of the scent increase the distance.'},
        {name:'Goat Legs', desc:'You can climb steep, rough surfaces and walls without making a Might roll.'},
        {name:'Prehensile Tail', desc:'You can hold and manipulate tiny objects using your tail, and even retrieve items from your person without spending 2 AP if it is unprepared.'}
      ],
      Avian: [
        {name:'Sharp Vision', desc:'You can roll twice and take the better result when making a Survival roll to track a creature, and tracking invisible creatures does not receive a penalty.'},
        {name:'Wings', desc:'You gain the ability to fly using wings that protrude from your back or are part of your arms.'},
        {name:'Vocal Mimicry', desc:'You can perfectly mimic sounds and words you hear.'},
        {name:'Talons', desc:'You can grab and poorly manipulate objects with your taloned feet. If you can fly, you can carry objects and creatures smaller than you by making a Might roll.'}
      ],
      Reptilian: [
        {name:'Scaled Skin', desc:'You gain +2 bonus Armor from your tough skin. If you gain another source of Armor, this bonus is added on top of it.'},
        {name:'Infrared Vision', desc:'You have the ability to see heat patterns. Most living things give off heat. Warm things are bright, cool things are gray, and cold things are black. Infravision is useless in areas of dim or brighter light and cannot be used to read without light. Infrared works when you are under the effects of hazardous darkness (smoke, magical darkness, etc).'},
        {name:'Heavy Tail', desc:'You can spend 1 AP and an Attack roll to slam your tail against a target; success knocks the target prone and deals damage.'},
        {name:'Chameleon Skin', desc:'You can change the color and pattern of your skin, letting you roll twice and take the better result when making an Agility roll to attempt stealth.'}
      ],
      Amphibian: [
        {name:'Sticky Skin', desc:'You can climb dry vertical surfaces without making a Might roll.'},
        {name:'Frog Tongue', desc:'You can launch your tongue to grab tiny objects or push objects such as doors and levers from a Short distance.'},
        {name:'Amphibious (Faunian)', desc:'You can breathe underwater and swim freely in rough waters without making a Might roll.'}
      ],
      Insectoid: [
        {name:'Spring Legs', desc:'You can leap vertically up to a Medium distance without making a Might roll.'},
        {name:'Compact Eyes', desc:'You can roll twice and take the better result when making a Mind roll to investigate or a Survival roll to find stealthed creatures.'},
        {name:'Wings', desc:'You gain the ability to fly using wings that protrude from your back or are part of your arms.'},
        {name:'Hardened Carapace', desc:'You gain +2 bonus Armor points from your carapace. If you gain another source of Armor, this bonus is added on top of it.'}
      ]
    }
  },
  {
    name: 'Serpensin',
    features: 'Humanoid · Medium · Up to 120 years · Languages: Common and Vipertongue',
    innate: [
      {name:'Serpent\u2019s Venom', desc:'You can make an Attack roll to bite a target and inflict them with the Poisoned condition until the end of their next turn, dealing 1 damage each time they act.'},
      {name:'Poison Resilience', desc:'You can roll twice and take the better result for saving against poisons, venoms, and the Poisoned condition.'}
    ],
    optional: [
      {name:'Ascended', desc:'You are no longer bipedal and now have a serpent\u2019s lower body. You can no longer be knocked Prone unless it\u2019s from a fall, and can climb surfaces such as poles, trees, and vines up without making a Might roll.'},
      {name:'Multi-Armed', desc:'You have two extra arms, allowing you to have two additional items or weapons at the ready.'}
    ]
  },
  {
    name: 'Half-Blood',
    features: 'A mix of two different ancestries, taking on the features and talents of them both.',
    halfBlood: true,
    halfBloodNote: 'Pick one innate skill for each ancestry you are a descendant from. You may later spend skill points to obtain other innate skills of those two ancestries, but do not have access to their optional skills.'
  }
];

/* Backgrounds: fixed Talents start at 15; 'choices' lets the player raise
   additional Talent(s) of their choice to 15. Aspired Adventurer instead
   starts with 15 in one chosen Talent and 13 in the rest. */
const BACKGROUND_DB = [
  {name:'Alchemist Savant', fixed:['Mind','Craft'], choices:1,
   bonus:'You can make two potions and poisons using the ingredients of one while brewing using Craft.'},
  {name:'Aspired Adventurer', fixed:[], choices:1, aspired:true,
   bonus:'Your party gains +1 bonus Reputation each time you gain Reputation. (Does not stack)'},
  {name:'Ex-Mercenary', fixed:['Might','Social'], choices:1,
   bonus:'You can re-roll a failed Social roll once when bartering reward pay or requesting information.'},
  {name:'Nobleborn', fixed:['Social','Mind'], choices:1,
   bonus:'Once per session during a Social Encounter, you can forgo adding Composure on an ineffective approach.'},
  {name:'Seafarer', fixed:['Survival','Agility'], choices:1,
   bonus:'You do not need to roll Survival to navigate waters, and you own a small personal ship, with access to it the next time you would need one.'},
  {name:'Street Urchin', fixed:['Agility','Mind'], choices:1,
   bonus:'You can re-roll a failed Agility roll when making a Stealth check once per scene.'},
  {name:'Wildborn', fixed:['Survival','Might'], choices:1,
   bonus:'You can re-roll a failed roll while in a natural environment once per scene. Unnatural environments include places like towns, ruins, ships, villages, and some dungeons.'},
  {name:'Guild Attendant', fixed:['Arcane','Mind'], choices:1,
   bonus:'Create a Friendly Rival that works for your guild of equal level to you.'},
  {name:'Custom Background', fixed:[], choices:3,
   bonus:'While you do not get a listed mechanical bonus, you may work with your GM to make a fitting bonus.'}
];

function getBackground(name){ return BACKGROUND_DB.find(b=>b.name===name); }
function getAncestry(name){ return ANCESTRY_DB.find(a=>a.name===name); }
