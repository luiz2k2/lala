import React, { useMemo, useState } from "react";
import "./App.css";

const products = [
  { id: "s1", name: "Corte Feminino", category: "cortes", price: 50.0, duration: "1h", image: "/img/corte.png" },
  { id: "s3", name: "Coloração Completa", category: "coloracao", price: 120.0, duration: "2h", image: "/img/coloracao.png" },
  { id: "s4", name: "Hidratação Capilar", category: "hidratacao", price: 80.0, duration: "1h 30min", image: "/img/hidratacao.png" },
  { id: "s5", name: "Manicure", category: "manicure", price: 40.0, duration: "45min", image: "/img/manicure.png" },
  { id: "s6", name: "Pedicure", category: "pedicure", price: 35.0, duration: "1h", image: "/img/pedicure.png" },
  { id: "s7", name: "Escova", category: "cortes", price: 35.0, duration: "30min", image: "/img/escova.png" },
];

const categories = [
  { id: "all", label: "Todos" },
  { id: "cortes", label: "Cortes" },
  { id: "coloracao", label: "Coloração" },
  { id: "hidratacao", label: "Hidratação" },
  { id: "manicure", label: "Manicure" },
  { id: "pedicure", label: "Pedicure" },
];

const categoryNames = {
  cortes: "Cortes",
  coloracao: "Coloração",
  hidratacao: "Hidratação",
  manicure: "Manicure",
  pedicure: "Pedicure",
};

function formatBRL(value) {
  return `R$ ${value.toFixed(2).replace(".", ",")}`;
}

function makeLocalId() {
  return `local-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function App() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [currentCategory, setCurrentCategory] = useState("all");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [hideBadgeUntilNextAdd, setHideBadgeUntilNextAdd] = useState(false);
  const [toasts, setToasts] = useState([]);

  const filteredProducts = useMemo(() => {
    if (currentCategory === "all") return products;
    return products.filter((product) => product.category === currentCategory);
  }, [currentCategory]);

  const cartCount = useMemo(
    () => agendamentos.reduce((sum, item) => sum + item.quantity, 0),
    [agendamentos]
  );

  const cartTotal = useMemo(
    () => agendamentos.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [agendamentos]
  );

  const showToast = (message, type = "success") => {
    const id = makeLocalId();
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3000);
  };

  const addToCart = (productId) => {
    setHideBadgeUntilNextAdd(false);
    const product = products.find((item) => item.id === productId);
    if (!product) {
      showToast("Serviço não encontrado", "error");
      return;
    }

    const existingItem = agendamentos.find((item) => item.product_id === productId);
    if (existingItem) {
      setAgendamentos((prev) =>
        prev.map((item) => {
          if (item.product_id !== productId) return item;
          return { ...item, quantity: item.quantity + 1 };
        })
      );
      showToast(`${product.name} atualizado!`, "success");
    } else {
      setAgendamentos((prev) => [
        ...prev,
        {
          __backendId: makeLocalId(),
          product_id: product.id,
          product_name: product.name,
          quantity: 1,
          price: product.price,
          added_at: new Date().toISOString(),
        },
      ]);
      showToast(`${product.name} agendado!`, "success");
    }

    setIsCartOpen(true);
  };

  const updateQuantity = (itemId, delta) => {
    const target = agendamentos.find((item) => item.__backendId === itemId);
    if (!target) return;

    const nextQuantity = target.quantity + delta;
    if (nextQuantity <= 0) {
      removeFromCart(itemId);
      return;
    }

    setAgendamentos((prev) =>
      prev.map((item) => {
        if (item.__backendId !== itemId) return item;
        return { ...item, quantity: nextQuantity };
      })
    );
  };

  const removeFromCart = (itemId) => {
    setAgendamentos((prev) => prev.filter((item) => item.__backendId !== itemId));
    showToast("Item removido", "success");
  };

  const finalizeScheduling = () => {
    setHideBadgeUntilNextAdd(true);
    showToast("Agendamento finalizado com sucesso!", "success");
    setIsCartOpen(false);
  };

  return (
    <div className="salon-app">
      <header className="topbar">
        <div className="container topbar-inner">
          <div className="brand-wrap">
            <div className="brand-badge">
              <span className="brand-main">R.tual</span>
              <span className="brand-sub">Hair Care</span>
            </div>
            <h1 className="brand-name">R.tual</h1>
          </div>

          <button className="cart-btn" onClick={() => setIsCartOpen(true)}>
            <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span>Meus Agendamentos</span>
            {!hideBadgeUntilNextAdd && cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="container hero-content">
          <h2>Transforme sua beleza com nossos serviços premium</h2>
          <p>Cortes, coloração e cuidados com a melhor qualidade e profissionais experientes</p>

          <div className="hero-tags">
            <button
              type="button"
              className="tag-pill clickable"
              aria-expanded={isHistoryOpen}
              onClick={() => setIsHistoryOpen((prev) => !prev)}
            >
              Nossa História
            </button>

            <div className="tag-pill">📍 Alameda dos Vidoeiros, 455 loja 33 Gramado Mall</div>
            <div className="tag-pill">📞 19 993895612</div>
          </div>

          {isHistoryOpen && (
            <div className="history-panel">
              <p>
                O R.TUAL é fruto da visão de Rita Domingues, especialista há mais de 30 anos em cabelos,
                mechas e alongamentos, que sempre entendeu que beleza verdadeira começa pelo cuidado
                consciente. Ao lado de seu sócio e marido, Fabiano Gomes, esse espaço foi construído para
                transformar essa forma de pensar em uma experiência concreta para cada cliente.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="categories">
        <div className="container category-list">
          {categories.map((category) => (
            <button
              key={category.id}
              className={currentCategory === category.id ? "category-btn active" : "category-btn"}
              onClick={() => setCurrentCategory(category.id)}
            >
              {category.label}
            </button>
          ))}
        </div>
      </section>

      <section className="services">
        <div className="container">
          <h3>Nossos Serviços</h3>
          <div className="services-grid">
            {filteredProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div
                  className="service-cover"
                  style={{
                    backgroundImage: `linear-gradient(135deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,.1) 100%), url('${product.image}')`,
                  }}
                />
                <div className="card-content">
                  <span className="category-text">{categoryNames[product.category] || product.category}</span>
                  <h4>{product.name}</h4>
                  <p className="duration">{product.duration}</p>
                  <div className="card-bottom">
                    <strong>{formatBRL(product.price)}</strong>
                    <button onClick={() => addToCart(product.id)}>Agendar</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div
        className={isCartOpen ? "cart-overlay show" : "cart-overlay"}
        onClick={() => setIsCartOpen(false)}
      />

      <aside className={isCartOpen ? "cart-sidebar open" : "cart-sidebar"}>
        <div className="cart-header">
          <h3>Meus Agendamentos</h3>
          <button aria-label="Fechar painel" onClick={() => setIsCartOpen(false)}>
            ✕
          </button>
        </div>

        <div className="cart-items">
          {agendamentos.length === 0 && <p className="empty-cart">Seus agendamentos estão vazios</p>}

          {agendamentos.map((item) => (
            <div className="cart-item" key={item.__backendId}>
              <div className="cart-thumb">✦</div>
              <div className="cart-info">
                <h4>{item.product_name}</h4>
                <p>{formatBRL(item.price)} cada</p>
                <div className="quantity-controls">
                  <button onClick={() => updateQuantity(item.__backendId, -1)}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.__backendId, 1)}>+</button>
                </div>
              </div>
              <div className="cart-actions">
                <strong>{formatBRL(item.price * item.quantity)}</strong>
                <button className="remove-btn" onClick={() => removeFromCart(item.__backendId)}>
                  Remover
                </button>
              </div>
            </div>
          ))}
        </div>

        {agendamentos.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total">
              <span>Total:</span>
              <strong>{formatBRL(cartTotal)}</strong>
            </div>
            <button className="checkout-btn" onClick={finalizeScheduling}>
              Finalizar Agendamento
            </button>
          </div>
        )}
      </aside>

      <div className="toast-container">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={toast.type === "error" ? "toast error" : "toast success"}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  );
}

