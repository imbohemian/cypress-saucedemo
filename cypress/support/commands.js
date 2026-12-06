Cypress.Commands.add('loginViaUI', (username, password) => {
  cy.visit('/')
  if (username) cy.get('[data-test="username"]').type(username)
  if (password) cy.get('[data-test="password"]').type(password, { log: false })
  cy.get('[data-test="login-button"]').click()
})

Cypress.Commands.add('loginAsStandardUser', () => {
  cy.fixture('users').then(({ standard }) => {
    cy.session(standard.username, () => {
      cy.loginViaUI(standard.username, standard.password)
      cy.location('pathname').should('eq', '/inventory.html')
    }, {
      validate: () => {
        cy.getCookie('session-username').should('exist')
      },
    })
  })
  cy.visit('/inventory.html', { failOnStatusCode: false })
  cy.get('[data-test="title"]').should('have.text', 'Products')
})

Cypress.Commands.add('addToCart', (productId) => {
  cy.get(`[data-test="add-to-cart-${productId}"]`).click()
  cy.get(`[data-test="remove-${productId}"]`).should('be.visible')
})

Cypress.Commands.add('cartBadgeShouldBe', (quantity) => {
  if (quantity === 0) {
    cy.get('[data-test="shopping-cart-badge"]').should('not.exist')
  } else {
    cy.get('[data-test="shopping-cart-badge"]').should('have.text', String(quantity))
  }
})

Cypress.Commands.add('fillCheckoutInfo', ({ firstName, lastName, postalCode } = {}) => {
  if (firstName) cy.get('[data-test="firstName"]').type(firstName)
  if (lastName) cy.get('[data-test="lastName"]').type(lastName)
  if (postalCode) cy.get('[data-test="postalCode"]').type(postalCode)
  cy.get('[data-test="continue"]').click()
})
