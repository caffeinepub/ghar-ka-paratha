import Array "mo:core/Array";
import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Order "mo:core/Order";
import Nat32 "mo:core/Nat32";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Types
  public type Category = {
    #paratha;
    #roti;
  };

  public type MenuItem = {
    id : Nat;
    name : Text;
    description : Text;
    category : Category;
    price : Nat;
    available : Bool;
    imageUrl : Text;
  };

  public type CartItem = {
    menuItem : MenuItem;
    quantity : Nat;
  };

  public type OrderStatus = {
    #new;
    #accepted;
    #completed;
    #cancelled;
  };

  public type Order = {
    id : Nat;
    customer : Principal;
    items : [CartItem];
    total : Nat;
    status : OrderStatus;
    timestamp : Time.Time;
  };

  public type UserProfile = {
    name : Text;
  };

  // State
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  var nextMenuItemId = 1;
  var nextOrderId = 1;

  let menuItems = Map.empty<Nat, MenuItem>();
  let orders = Map.empty<Nat, Order>();
  let wishlists = Map.empty<Principal, List.List<CartItem>>();
  let carts = Map.empty<Principal, List.List<CartItem>>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Initialize with default menu items
  public shared ({ caller }) func initialize() : async () {
    // Assign admin role (should be called with admin Principal)
    AccessControl.assignRole(accessControlState, caller, caller, #admin);

    // Seed menu items
    let defaultParathas : [(Text, Text, Nat, Text)] = [
      ("Aloo Paratha", "Stuffed with seasoned potato filling", 120, "aloo_paratha.jpg"),
      ("Paneer Paratha", "Filled with spiced cottage cheese", 150, "paneer_paratha.jpg"),
      ("Gobi Paratha", "Stuffed with cauliflower blend", 130, "gobi_paratha.jpg"),
      ("Methi Paratha", "Infused with fenugreek leaves", 110, "methi_paratha.jpg"),
      ("Plain Roti", "Traditional Indian bread", 40, "plain_roti.jpg"),
    ];

    var id = 1;
    for (item in defaultParathas.values()) {
      let (name, desc, price, image) = item;
      let menuItem : MenuItem = {
        id;
        name;
        description = desc;
        category = #paratha;
        price;
        available = true;
        imageUrl = image;
      };
      menuItems.add(id, menuItem);
      id += 1;
    };

    nextMenuItemId := id;
  };

  // Menu Management (Admin)
  public shared ({ caller }) func addMenuItem(name : Text, description : Text, category : Category, price : Nat, available : Bool, imageUrl : Text) : async Nat {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add menu items");
    };

    let id = nextMenuItemId;
    let menuItem : MenuItem = {
      id;
      name;
      description;
      category;
      price;
      available;
      imageUrl;
    };

    menuItems.add(id, menuItem);
    nextMenuItemId += 1;
    id;
  };

  public shared ({ caller }) func updateMenuItem(id : Nat, name : Text, description : Text, category : Category, price : Nat, available : Bool, imageUrl : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update menu items");
    };

    switch (menuItems.get(id)) {
      case (null) { Runtime.trap("Menu item not found") };
      case (?_) {
        let menuItem : MenuItem = {
          id;
          name;
          description;
          category;
          price;
          available;
          imageUrl;
        };
        menuItems.add(id, menuItem);
      };
    };
  };

  public shared ({ caller }) func deleteMenuItem(id : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete menu items");
    };

    switch (menuItems.get(id)) {
      case (null) { Runtime.trap("Menu item not found") };
      case (?_) {
        menuItems.remove(id);
      };
    };
  };

  public query ({ caller }) func getMenuItems() : async [MenuItem] {
    menuItems.values().toArray();
  };

  // Wishlist Management
  public shared ({ caller }) func addToWishlist(item : CartItem) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage wishlists");
    };

    let wishlist = switch (wishlists.get(caller)) {
      case (null) { List.empty<CartItem>() };
      case (?list) { list };
    };

    wishlist.add(item);
    wishlists.add(caller, wishlist);
  };

  public shared ({ caller }) func removeFromWishlist(itemId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage wishlists");
    };

    switch (wishlists.get(caller)) {
      case (null) { Runtime.trap("Wishlist not found") };
      case (?wishlist) {
        let filtered : List.List<CartItem> = wishlist.filter(
          func(item) { item.menuItem.id != itemId }
        );
        wishlists.add(caller, filtered);
      };
    };
  };

  public query ({ caller }) func getWishlist() : async [CartItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access wishlists");
    };

    switch (wishlists.get(caller)) {
      case (null) { [] };
      case (?wishlist) { wishlist.toArray() };
    };
  };

  // Cart Management
  public shared ({ caller }) func addToCart(item : CartItem) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage carts");
    };

    let cart = switch (carts.get(caller)) {
      case (null) { List.empty<CartItem>() };
      case (?list) { list };
    };

    cart.add(item);
    carts.add(caller, cart);
  };

  public shared ({ caller }) func removeFromCart(itemId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage carts");
    };

    switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart not found") };
      case (?cart) {
        let filtered : List.List<CartItem> = cart.filter(
          func(item) { item.menuItem.id != itemId }
        );
        carts.add(caller, filtered);
      };
    };
  };

  public shared ({ caller }) func updateCartItem(menuItemId : Nat, quantity : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage carts");
    };

    switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart not found") };
      case (?cart) {
        let updatedCart : List.List<CartItem> = cart.map(
          func(item) {
            if (item.menuItem.id == menuItemId) {
              {
                menuItem = item.menuItem;
                quantity;
              };
            } else {
              item;
            };
          }
        );
        carts.add(caller, updatedCart);
      };
    };
  };

  public query ({ caller }) func getCart() : async [CartItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access carts");
    };

    switch (carts.get(caller)) {
      case (null) { [] };
      case (?cart) { cart.toArray() };
    };
  };

  public query ({ caller }) func getOrderSummary() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access order summaries");
    };

    switch (carts.get(caller)) {
      case (null) { 0 };
      case (?cart) {
        var subtotal = 0;
        for (item in cart.values()) {
          subtotal += item.menuItem.price * item.quantity;
        };
        subtotal;
      };
    };
  };

  // Orders
  public shared ({ caller }) func placeOrder() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can place orders");
    };

    let cart = switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart is empty") };
      case (?cart) { cart };
    };

    if (cart.size() == 0) { Runtime.trap("Cart is empty") };

    var total = 0;
    for (item in cart.values()) {
      total += item.menuItem.price * item.quantity;
    };

    let orderId = nextOrderId;
    let order : Order = {
      id = orderId;
      customer = caller;
      items = cart.toArray();
      total;
      status = #new;
      timestamp = Time.now();
    };

    orders.add(orderId, order);
    carts.remove(caller);
    nextOrderId += 1;
    orderId;
  };

  public shared ({ caller }) func updateOrderStatus(orderId : Nat, status : OrderStatus) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };

    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        let updatedOrder : Order = {
          id = order.id;
          customer = order.customer;
          items = order.items;
          total = order.total;
          status;
          timestamp = order.timestamp;
        };
        orders.add(orderId, updatedOrder);
      };
    };
  };

  public query ({ caller }) func getOrderHistory() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access order history");
    };

    let allOrders = orders.values().toArray();
    let customerOrders = allOrders.filter(func(order) { order.customer == caller });
    customerOrders.reverse();
  };

  public query ({ caller }) func getAllOrders() : async [Order] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can access all orders");
    };
    orders.values().toArray();
  };

  public query ({ caller }) func getOrderById(orderId : Nat) : async ?Order {
    switch (orders.get(orderId)) {
      case (null) { null };
      case (?order) {
        // Only the customer who placed the order or an admin can view it
        if (order.customer != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };
        ?order;
      };
    };
  };
};
