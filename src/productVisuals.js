// Lokale, produktspezifische Piktogramme statt eines einzigen Kategorie-Emojis.
// Wo Unicode kein eigenes Symbol bietet, helfen Kombinationen; keine Netzabfragen.
const visuals = Object.freeze({
 apple:'🍎',banana:'🍌',tomato:'🍅',avocado:'🥑',strawberry:'🍓',raspberry:'🔴🫐',blueberry:'🫐',grape:'🍇',orange:'🍊',lemon:'🍋',lime:'🍋‍🟩',grapefruit:'🍊🩷',pear:'🍐',peach:'🍑',mango:'🥭',pineapple:'🍍',
 potato:'🥔',carrot:'🥕',onion:'🧅',garlic:'🧄',cucumber:'🥒',lettuce:'🥬',pepper:'🫑',zucchini:'🥒🟩',eggplant:'🍆',broccoli:'🥦',spinach:'🌿🥬',mushroom:'🍄',parsley:'🌿',basil:'🌱',
 milk:'🥛',eggs:'🥚',cheese:'🧀',butter:'🧈',yogurt:'🥣🥛',cream:'🥛🫗',quark:'🥣🥄',mozzarella:'⚪🧀',baguette:'🥖',bread:'🍞',roll:'🥯',croissant:'🥐',toast:'🍞♨️',
 chicken:'🍗',beef:'🥩',mince:'🥩🔪',salmon:'🐟🟠',tuna:'🐟',tofu:'⬜🌱',ham:'🍖',rice:'🍚',pasta:'🍝',flour:'🌾⚪',sugar:'🧂🍬',salt:'🧂',blackpepper:'⚫🧂',oil:'🫒🫗',vinegar:'🍾🍇',oats:'🌾🥣',lentils:'🫘🟤',chickpeas:'🫘🟡',beans:'🫘',honey:'🍯',jam:'🫙🍓',chocolate:'🍫',nuts:'🌰',almonds:'🥜🌰',tomatosauce:'🫙🍅',mustard:'🫙🟡',
 pizza:'🍕❄️',peas:'🟢❄️',fries:'🍟❄️',icecream:'🍨',water:'💧',sparkling:'💧🫧',coffee:'☕',tea:'🍵',juice:'🧃🍊',oatmilk:'🌾🥛',soap:'🧼',shampoo:'🧴🫧',toothpaste:'🪥',deodorant:'🧴💨',showergel:'🚿🧴',paper:'🧻',detergent:'🧺🫧',dishsoap:'🍽️🫧',sponge:'🧽',trashbags:'🗑️',coconutmilk:'🥥🥛',curry:'🟡🌶️',paprika:'🔴🌶️',wrap:'🌯',soysauce:'🫙🫘',stock:'🥣🥕',puddingrice:'🍚🥛',cinnamon:'🪵🤎',starch:'🌽⚪',gelatin:'🟨',chia:'🌱⚫',tissues:'🤧'
})
export const productVisual = product => product && Object.hasOwn(visuals,product.id) ? visuals[product.id] : null
