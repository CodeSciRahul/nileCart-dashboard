export const queryKeys = {
  auth: {
    session: ["auth", "session"],
  },
  seller: {
    profile: ["seller", "profile"],
    stats: ["seller", "stats"],
    products: (filters) => ["seller", "products", filters],
    orders: (filters) => ["seller", "orders", filters],
    order: (id) => ["seller", "orders", id],
  },
  admin: {
    stats: ["admin", "stats"],
    sellers: (status) => ["admin", "sellers", status],
    seller: (id) => ["admin", "sellers", "detail", id],
    users: (role) => ["admin", "users", role],
    orders: (filters) => ["admin", "orders", filters],
    order: (id) => ["admin", "orders", "detail", id],
    shipments: (filters) => ["admin", "shipments", filters],
    tookanTeams: ["admin", "tookan", "teams"],
    tookanAgents: ["admin", "tookan", "agents"],
    coupons: ["admin", "coupons"],
    banners: ["admin", "banners"],
    announcements: ["admin", "announcements"],
    categories: ["admin", "categories"],
    homeSections: ["admin", "homeSections"],
  },
  categories: {
    all: ["categories"],
  },
};
