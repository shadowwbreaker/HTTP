class ColdStartRecovery:

    async def sync_all(self, positions, state_machine, exchange):

        account = await exchange.get_account()

        # Sync balances
        for balance in account["balances"]:
            if float(balance["free"]) > 0:
                pass

        # Sync open orders
        exchange_info = await exchange.get_exchange_info()

        for symbol_data in exchange_info["symbols"]:
            symbol = symbol_data["symbol"]
            try:
                orders = await exchange.get_open_orders(symbol)
                for order in orders:
                    state_machine.set_initial(str(order["orderId"]))
            except:
                continue