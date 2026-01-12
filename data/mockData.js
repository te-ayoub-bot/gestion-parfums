window.App = window.App || {};

const generateUUID = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
};

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomChoice = (arr) => arr[Math.floor(Math.random() * arr.length)];


const BRANDS_DATA = [
    { name: "Chanel", country: "France", email: "contact@chanel.com" },
    { name: "Dior", country: "France", email: "contact@dior.com" },
    { name: "Yves Saint Laurent", country: "France", email: "contact@ysl.com" },
    { name: "Gucci", country: "Italy", email: "contact@gucci.com" },
    { name: "Tom Ford", country: "USA", email: "contact@tomford.com" },
    { name: "Hermès", country: "France", email: "contact@hermes.com" },
    { name: "Versace", country: "Italy", email: "contact@versace.com" },
    { name: "Givenchy", country: "France", email: "contact@givenchy.com" }
];


const PERFUMES_DATA = [
    {
        name: "N°5 Eau de Parfum",
        brand: "Chanel",
        category: "Femme",
        price: 1350,
        stock: 50,
        description: "L'essence même de la féminité. Un bouquet floral poudré, mythique et intemporel.",
        image: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&q=80&w=500" // Iconic glass bottle
    },
    {
        name: "Bleu de Chanel",
        brand: "Chanel",
        category: "Homme",
        price: 1120,
        stock: 30,
        description: "Un aromatique-boisé au sillage captivant. Une élégance intemporelle dans un flacon bleu profond.",
        image: "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&q=80&w=500" 
    },
    {
        name: "Sauvage",
        brand: "Dior",
        category: "Homme",
        price: 1200,
        stock: 45,
        description: "Une fraîcheur radicale, brute et noble à la fois. Des notes de bergamote Reggio et d'ambroxan.",
        image: "https://parfumerieluxofficiel.ma/wp-content/uploads/2024/11/DIOR-SAUVAGE-PARFUM_-1.webp" 
    },
    {
        name: "Dior Homme Intense",
        brand: "Dior",
        category: "Homme",
        price: 1300,
        stock: 40,
        description: "L'élégance noble et sophistiquée d'un iris ambré.",
        image: "https://kosmenia.ma/cdn/shop/files/dior_homme_eau_de_parfum_intense_f_grande.jpg?v=1710947007" 
    },
    {
        name: "J'adore",
        brand: "Dior",
        category: "Femme",
        price: 1500,
        stock: 0,
        description: "Le grand floral féminin de Dior. Un bouquet façonné au détail près, comme une fleur sur-mesure.",
        image: "https://images.unsplash.com/photo-1587017539504-67cfbddac569?auto=format&fit=crop&q=80&w=500" 
    },
    {
        name: "Black Orchid",
        brand: "Tom Ford",
        category: "Mixte",
        price: 1650,
        stock: 15,
        description: "Luxueux et sensuel, avec des accords riches et ténébreux d'orchidée noire et d'épices.",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTa7sYesoy_K_yAKuEymcK130fsLL3w1sBMSQ&s" 
    },
    {
        name: "Libre",
        brand: "Yves Saint Laurent",
        category: "Femme",
        price: 1050,
        stock: 60,
        description: "La liberté de vivre tout terriblement. La lavande florale, entre fraîcheur et sensualité brûlante.",
        image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&q=80&w=500" 
    },
    {
        name: "Terre d'Hermès",
        brand: "Hermès",
        category: "Homme",
        price: 980,
        stock: 25,
        description: "Une eau entre terre et ciel. Une structure verticale construite autour de notes boisées.",
        image: "https://kosmenia.ma/cdn/shop/products/terre_dhermes_parfum_p_1200x1200.jpg?v=1618864064" 
    },
    {
        name: "Eros",
        brand: "Versace",
        category: "Homme",
        price: 850,
        stock: 80,
        description: "Amour, passion, beauté et désir. Une fraîcheur intense et vibrante.",
        image: "https://www.boutika.co.ma/51180-large_default/versace-eros-pour-homme.jpg" 
    },
    {
        name: "L'Interdit",
        brand: "Givenchy",
        category: "Femme",
        price: 1100,
        stock: 40,
        description: "Un hommage à une féminité audacieuse. Une invitation à franchir ses propres limites.",
        image: "https://static.sweetcare.com/img/prd/488/v-638693579613465109/givenchy-011421gv-1.webp" 
    },
    {
        name: "Gucci Bloom",
        brand: "Gucci",
        category: "Femme",
        price: 950,
        stock: 35,
        description: "Un jardin rempli de fleurs diverses et de plantes qui évoquent la richesse d'un jardin.",
        image: "https://images.unsplash.com/photo-1557170334-a9632e77c6e4?auto=format&fit=crop&q=80&w=500" 
    },
    {
        name: "Lost Cherry",
        brand: "Tom Ford",
        category: "Mixte",
        price: 2850,
        stock: 5,
        description: "Un voyage corsé dans l'interdit. Un contraste révélateur entre l'éclat ludique de la cerise et la chair succulente.",
        image: "https://www.suenos.ma/images/virtuemart/product/cwjdnqkd.jpg" 
    },
    {
        name: "La Nuit de L'Homme",
        brand: "Yves Saint Laurent",
        category: "Homme",
        price: 920,
        stock: 55,
        description: "Un parfum oriental frais, fait de tensions et de chocs olfactifs.",
        image: "https://daisy.ma/wp-content/uploads/2023/07/000351782alt2-e1698061591120.webp"
    }
];

window.App.generateMockData = () => {
    // Generate Brands
    const brands = BRANDS_DATA.map(b => ({
        id: generateUUID(),
        name: b.name,
        country: b.country,
        contactEmail: b.email
    }));

    // Generate Perfumes linking to Brands
    const perfumes = PERFUMES_DATA.map(p => {
        const brand = brands.find(b => b.name === p.brand) || brands[0];
        return {
            id: generateUUID(),
            name: p.name,
            brandId: brand.id,
            brandName: brand.name,
            category: p.category,
            price: p.price,
            stock: p.stock,
            description: p.description,
            image: p.image
        };
    });

    const clients = Array.from({ length: 15 }).map((_, i) => ({
        id: generateUUID(),
        name: `Client ${i + 1}`,
        email: `client${i + 1}@example.com`,
        phone: `+33 6 ${randomInt(10, 99)} ${randomInt(10, 99)} ${randomInt(10, 99)} ${randomInt(10, 99)}`,
        totalOrders: randomInt(0, 5)
    }));

    const orders = Array.from({ length: 10 }).map(() => {
        const client = randomChoice(clients);
        return {
            id: generateUUID(),
            clientId: client.id,
            clientName: client.name,
            date: new Date(Date.now() - randomInt(0, 10000000000)).toISOString(),
            totalAmount: randomInt(100, 500),
            status: randomChoice(["Pending", "Shipped", "Delivered", "Cancelled"]),
            itemsCount: randomInt(1, 3)
        };
    });

    const suppliers = Array.from({ length: 8 }).map((_, i) => ({
        id: generateUUID(),
        name: `Fournisseur ${i + 1}`,
        category: "Matières Premières",
        contact: `supply${i + 1}@perfumeb2b.com`
    }));

    return { brands, perfumes, clients, orders, suppliers };
};
