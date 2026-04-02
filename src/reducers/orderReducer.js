const ORDER_ACTIONS = {
  hydrate: 'orders/hydrate',
  add: 'orders/add',
  replaceAll: 'orders/replace-all',
}

export function orderReducer(state, action) {
  switch (action.type) {
    case ORDER_ACTIONS.hydrate:
      return Array.isArray(action.payload) ? action.payload : []

    case ORDER_ACTIONS.add:
      return [action.payload, ...state]

    case ORDER_ACTIONS.replaceAll:
      return Array.isArray(action.payload) ? action.payload : state

    default:
      return state
  }
}

export const orderActions = ORDER_ACTIONS
