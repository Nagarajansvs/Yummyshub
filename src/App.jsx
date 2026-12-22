import React, { useState } from "react";
import OrderForm from "./OrderForm.jsx";
import QuantityPicker from "./QuantityPicker.jsx";

const BRAND_NAME = "Yummy's Hub";
const WHATSAPP_NUMBER = "919047343441";

const createWhatsAppOrderLink = (message) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

const menuItems = [
  {
    name: "Veg Momo",
    price: 80,
    portion: "6 pcs",
    category: "Momo",
    description: "Soft, savoury veggie-filled momos, made fresh at home.",
    tag: "Homestyle favourite",
    image:
      "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=900&q=85",
    alt: "Fresh dumplings served with dipping sauce",
  },
  {
    name: "Veg Corn Cheese",
    price: 110,
    portion: "6 pcs",
    category: "Momo",
    description: "Sweet corn and melty cheese wrapped in a tender momo.",
    tag: "Cheesy goodness",
    image:
      "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=900&q=85",
    alt: "Freshly prepared dumplings",
  },
  {
    name: "Veg Paneer Momo",
    price: 110,
    portion: "6 pcs",
    category: "Momo",
    description: "A comforting paneer filling with a homestyle veggie touch.",
    tag: "Made with care",
    image:
      "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=900&q=85",
    alt: "Steamed vegetable momos served with dipping sauce",
  },
  {
    name: "Penne Pasta (Red Sauce)",
    price: 130,
    portion: "1 bowl",
    category: "Pasta",
    description: "Penne pasta tossed in a flavourful homestyle tomato sauce.",
    tag: "Red sauce",
    image:
      "https://images.unsplash.com/photo-1777333033368-6bbb5d022a08?auto=format&fit=crop&w=900&q=85",
    alt: "Penne pasta with red tomato sauce on a white plate",
  },
  {
    name: "Penne Pasta (White Sauce)",
    price: 130,
    portion: "1 bowl",
    category: "Pasta",
    description: "Penne pasta coated in a creamy, comforting white sauce.",
    tag: "White sauce",
    image:
      "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85",
    alt: "Penne pasta with creamy white sauce",
  },
  {
    name: "Macaroni Pasta (Red Sauce)",
    price: 120,
    portion: "1 bowl",
    category: "Pasta",
    description: "Macaroni pasta cooked in a tasty, homestyle tomato sauce.",
    tag: "Red sauce",
    image:
      "https://images.unsplash.com/photo-1752095809237-1fe8b70995a2?auto=format&fit=crop&w=900&q=85",
    alt: "Macaroni pasta with red sauce",
  },
  {
    name: "Macaroni Pasta (White Sauce)",
    price: 120,
    portion: "1 bowl",
    category: "Pasta",
    description: "Macaroni pasta tossed in smooth, creamy white sauce.",
    tag: "White sauce",
    image:
      "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85",
    alt: "Macaroni pasta with creamy white sauce",
  },
  {
    name: "Peach Mojito",
    price: 59,
    portion: "300 ml",
    category: "Mojito",
    description: "A refreshing peach mojito with fruity, cool notes.",
    tag: "Peach",
    image:
      "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=85",
    alt: "A refreshing peach mojito in a chilled glass",
  },
  {
    name: "Green Apple Mojito",
    price: 59,
    portion: "300 ml",
    category: "Mojito",
    description: "A crisp green apple mojito with a refreshing citrus finish.",
    tag: "Green apple",
    image:
      "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=85",
    alt: "A refreshing green apple mojito in a chilled glass",
  },
  {
    name: "Blue Curacao Mojito",
    price: 59,
    portion: "300 ml",
    category: "Mojito",
    description: "A vibrant blue curacao mojito with citrusy, cool notes.",
    tag: "Blue curacao",
    image:
      "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=85",
    alt: "A refreshing blue curacao mojito in a chilled glass",
  },
];

function App() {
  const [quantities, setQuantities] = useState({});

  const changeQuantity = (name, quantity) =>
    setQuantities((current) => ({ ...current, [name]: quantity }));

  return (
    <>
      <header className="site-header">
        <nav
          className="navbar navbar-expand-md page-container"
          aria-label="Main navigation"
        >
          <a
            className="navbar-brand brand-lockup"
            href="#home"
            aria-label={`${BRAND_NAME} home`}
          >
            <span className="brand-mark" aria-hidden="true">
              Y.H
            </span>
            <span>
              {BRAND_NAME}
              <small>HOME KITCHEN · MADE WITH LOVE</small>
            </span>
          </a>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNavigation"
            aria-controls="mainNavigation"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>
          <div className="collapse navbar-collapse" id="mainNavigation">
            <div className="navbar-nav ms-auto align-items-md-center gap-md-4">
              <a className="nav-link" href="#our-story">
                Our story
              </a>
              <a className="nav-link" href="#menu">
                The menu
              </a>
              <a className="nav-link" href="#goodness">
                Our goodness
              </a>
              <a className="btn btn-terracotta nav-order" href="#order">
                Order now <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
        </nav>
      </header>

      <main>
        <section className="hero page-container" id="home">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="eyebrow-dot" /> A LITTLE HOME KITCHEN
            </span>
            <h1>
              Good food.
              <br />
              Made with <em>heart.</em>
            </h1>
            <p className="hero-description">
              Homely momos and feel-good pasta, made fresh in our kitchen and
              delivered with a little extra love.
            </p>
            <div className="hero-actions">
              <a href="#order" className="btn btn-terracotta btn-lg">
                Order now <span aria-hidden="true">↓</span>
              </a>
              <span className="made-note">
                <span aria-hidden="true">✳</span> Freshly made, never fussy
              </span>
            </div>
            <div className="hero-proof">
              <span>
                <b>01</b> Homestyle comfort
              </span>
              <span>
                <b>02</b> No preservatives
              </span>
              <span>
                <b>03</b> Made to order
              </span>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-photo">
              <img
                src="https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=1200&q=90"
                alt="A plate of freshly made dumplings"
              />
            </div>
            <div className="photo-sticker">
              <span>made fresh</span>
              <strong>with love</strong>
              <span>every single time</span>
            </div>
            <div className="hero-caption">
              <span className="caption-dot" /> THE COMFORT FOOD CLUB
            </div>
          </div>
          <div className="hero-scribble" aria-hidden="true">
            aah, yum!
          </div>
        </section>

        <section className="promise-strip" id="goodness">
          <div className="page-container promise-inner">
            <span className="promise-intro">
              A little goodness in every bite
            </span>
            <span>
              <span className="promise-icon">✿</span> Honest ingredients
            </span>
            <span>
              <span className="promise-icon">⌂</span> Small home kitchen
            </span>
            <span>
              <span className="promise-icon">♡</span> Cooked fresh for you
            </span>
          </div>
        </section>

        <section className="menu-section page-container" id="menu">
          <div className="section-heading">
            <div>
              <span className="eyebrow">FROM OUR KITCHEN TO YOURS</span>
              <h2>
                Comfort looks <em>delicious.</em>
              </h2>
              <p>Made in little batches. Loved in big bites.</p>
            </div>
            <span className="menu-side-note">
              A menu full of
              <br />
              the good stuff <span>↙</span>
            </span>
          </div>

          <div className="menu-toolbar">
            <span className="menu-count">Ten favourites</span>
            <div
              className="menu-offers"
              aria-label="Delivery and discount details"
            >
              <span>Delivery charge: ₹30</span>
              <span>₹10 discount on purchases above ₹500</span>
            </div>
          </div>

          {["Momo", "Pasta", "Mojito"].map((category) => (
            <div className="menu-category-section" key={category}>
              <h3 className="menu-category-heading">{category}</h3>
              <div className="row g-4 menu-grid">
                {menuItems
                  .filter((item) => item.category === category)
                  .map((item) => (
                    <div className="col-12 col-sm-6 col-lg-3" key={item.name}>
                      <article
                        className={`menu-card menu-card-${menuItems.indexOf(item) + 1}`}
                      >
                        <div className="menu-card-image">
                          <img src={item.image} alt={item.alt} loading="lazy" />
                          <span className="menu-tag">{item.tag}</span>
                          <span className="menu-number">
                            0{menuItems.indexOf(item) + 1}
                          </span>
                        </div>
                        <div className="menu-card-body">
                          <span className="menu-category">{item.category}</span>
                          <h3>{item.name}</h3>
                          <p>{item.description}</p>
                          <div className="menu-card-order">
                            <span className="menu-price">
                              ₹{item.price}
                              <small>{item.portion}</small>
                            </span>
                            <QuantityPicker
                              name={item.name}
                              quantity={quantities[item.name] || 0}
                              onChange={(quantity) =>
                                changeQuantity(item.name, quantity)
                              }
                            />
                          </div>
                        </div>
                      </article>
                    </div>
                  ))}
              </div>
            </div>
          ))}
          <p className="menu-footnote">
            All dishes are prepared fresh to order. Please let us know about any
            food allergies.
          </p>
        </section>

        <OrderForm
          brandName={BRAND_NAME}
          items={menuItems}
          quantities={quantities}
          onQuantityChange={changeQuantity}
          createOrderLink={createWhatsAppOrderLink}
        />

        <section className="story-section" id="our-story">
          <div className="page-container story-layout">
            <div className="story-image-wrap">
              <img
                src="https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1100&q=85"
                alt="A warm, sunlit home kitchen"
                loading="lazy"
              />
              <span className="story-image-label">
                A real kitchen. A lot of love.
              </span>
            </div>
            <div className="story-copy">
              <span className="eyebrow">A NOTE FROM OUR HOME</span>
              <h2>
                Not a restaurant.
                <br />A <em>little more personal.</em>
              </h2>
              <p>
                Yummy's Hub started with the kind of food we love sharing at
                home: warm, comforting, and made with care. Every order gets the
                same attention we would give a meal for our own family.
              </p>
              <p className="story-signoff">
                From our home kitchen, with love <span>♡</span>
              </p>
              <a className="story-link" href="#menu">
                Come see what's cooking <span>→</span>
              </a>
            </div>
          </div>
        </section>

        <section className="closing-cta page-container">
          <span className="closing-flower" aria-hidden="true">
            ✿
          </span>
          <div>
            <span className="eyebrow">YOUR COMFORT FOOD IS CALLING</span>
            <h2>
              Make today a little <em>yummier.</em>
            </h2>
          </div>
          <a href="#order" className="btn btn-terracotta">
            Order now <span aria-hidden="true">↑</span>
          </a>
        </section>
      </main>

      <footer className="site-footer">
        <div className="page-container footer-inner">
          <a className="brand-lockup footer-brand" href="#home">
            <span className="brand-mark" aria-hidden="true">
              y.
            </span>
            <span>
              {BRAND_NAME}
              <small>HOME KITCHEN · MADE WITH LOVE</small>
            </span>
          </a>
          <span className="footer-note">
            Cooked with care. Shared with joy.
          </span>
          <a className="footer-top" href="#home">
            Back to the top ↑
          </a>
        </div>
      </footer>
    </>
  );
}

export default App;
