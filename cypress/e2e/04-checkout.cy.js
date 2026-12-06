/// <reference types="cypress" />

const TAX_RATE = 0.08
const moneyFrom = (text) => Number(text.split('$')[1])

describe('Funcionalidade: Checkout (finalização da compra)', () => {
  let products
  let customer

  before(() => {
    cy.fixture('products').then((data) => { products = data })
    cy.fixture('checkout').then((data) => { customer = data })
  })

  beforeEach(() => {
    cy.loginAsStandardUser()
    cy.addToCart(products.backpack.id)
    cy.addToCart(products.bikeLight.id)
    cy.get('[data-test="shopping-cart-link"]').click()
    cy.get('[data-test="checkout"]').click()
    cy.location('pathname').should('eq', '/checkout-step-one.html')
  })

  context('Validação dos dados do comprador', () => {
    const camposObrigatorios = [
      { campo: 'First Name', omitir: 'firstName' },
      { campo: 'Last Name', omitir: 'lastName' },
      { campo: 'Postal Code', omitir: 'postalCode' },
    ]

    camposObrigatorios.forEach(({ campo, omitir }, index) => {
      it(`CT${19 + index} - deve exigir o campo "${campo}"`, () => {
        cy.fillCheckoutInfo({ ...customer, [omitir]: '' })

        cy.get('[data-test="error"]').should('have.text', `Error: ${campo} is required`)
        cy.location('pathname').should('eq', '/checkout-step-one.html')
      })
    })
  })

  context('Resumo e conclusão do pedido', () => {
    it('CT22 - deve calcular corretamente subtotal, imposto (8%) e total', () => {
      cy.fillCheckoutInfo(customer)
      cy.location('pathname').should('eq', '/checkout-step-two.html')

      const expectedSubtotal = products.backpack.price + products.bikeLight.price
      const expectedTax = Number((expectedSubtotal * TAX_RATE).toFixed(2))
      const expectedTotal = Number((expectedSubtotal + expectedTax).toFixed(2))

      cy.get('[data-test="subtotal-label"]').invoke('text').then((text) => {
        expect(moneyFrom(text)).to.be.closeTo(expectedSubtotal, 0.001)
      })
      cy.get('[data-test="tax-label"]').invoke('text').then((text) => {
        expect(moneyFrom(text)).to.equal(expectedTax)
      })
      cy.get('[data-test="total-label"]').invoke('text').then((text) => {
        expect(moneyFrom(text)).to.equal(expectedTotal)
      })
    })

    it('CT23 - deve concluir a compra e esvaziar o carrinho', () => {
      cy.fillCheckoutInfo(customer)
      cy.get('[data-test="finish"]').click()

      cy.location('pathname').should('eq', '/checkout-complete.html')
      cy.get('[data-test="complete-header"]').should('have.text', 'Thank you for your order!')
      cy.cartBadgeShouldBe(0)

      cy.get('[data-test="back-to-products"]').click()
      cy.location('pathname').should('eq', '/inventory.html')
    })

    it('CT24 - deve cancelar na tela de resumo e manter os itens no carrinho', () => {
      cy.fillCheckoutInfo(customer)
      cy.location('pathname').should('eq', '/checkout-step-two.html')

      cy.get('[data-test="cancel"]').click()

      cy.location('pathname').should('eq', '/inventory.html')
      cy.cartBadgeShouldBe(2)
    })
  })
})
