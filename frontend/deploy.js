const { ApiPromise, WsProvider } = require('@polkadot/api');
const { CodePromise } = require('@polkadot/api-contract');
const { Keyring } = require('@polkadot/keyring');
const fs = require('fs');
const path = require('path');

async function main() {
  console.log('Connecting to Portaldot node at ws://127.0.0.1:9944...');
  const wsProvider = new WsProvider('ws://127.0.0.1:9944');
  const api = await ApiPromise.create({ provider: wsProvider });

  console.log('Setting up Alice keyring...');
  const keyring = new Keyring({ type: 'sr25519' });
  const alice = keyring.addFromUri('//Alice');

  console.log('Loading compiled WASM and ABI metadata...');
  const abiJson = JSON.parse(fs.readFileSync(path.join(__dirname, '../contract/target_custom/portal_pay.json'), 'utf8'));
  const wasm = fs.readFileSync(path.join(__dirname, '../contract/target_custom/portal_pay.wasm'));

  console.log('Uploading contract WASM and instantiating...');
  const code = new CodePromise(api, abiJson, wasm);

  // Set generous gas limits for deployment (WeightV2)
  const gasLimit = api.registry.createType('WeightV2', {
    refTime: 100_000_000_000,
    proofSize: 3_000_000
  });

  const tx = code.tx.new({ gasLimit, storageDepositLimit: null }, 500000);

  return new Promise((resolve, reject) => {
    let unsub;
    tx.signAndSend(alice, ({ status, events, dispatchError }) => {
      if (dispatchError) {
        if (dispatchError.isModule) {
          const decoded = api.registry.findMetaError(dispatchError.asModule);
          reject(new Error(`Dispatch Error: ${decoded.section}.${decoded.name}`));
        } else {
          reject(new Error(`Dispatch Error: ${dispatchError.toString()}`));
        }
        if (unsub) unsub();
      } else if (status.isInBlock) {
        console.log(`Included in block: ${status.asInBlock}`);
      } else if (status.isFinalized) {
        console.log(`Finalized in block: ${status.asFinalized}`);
        
        // Find the instantiation event to get the contract address
        let contractAddress = null;
        events.forEach(({ event }) => {
          if (api.events.contracts?.Instantiated?.is(event)) {
            // event.data[1] is the instantiated contract address
            contractAddress = event.data[1].toString();
          }
        });

        if (contractAddress) {
          resolve(contractAddress);
        } else {
          reject(new Error('Instantiation completed but Instantiated event was not found in block events.'));
        }
        if (unsub) unsub();
      }
    })
    .then(fn => { unsub = fn; })
    .catch(reject);
  });
}

main().then((addr) => {
  console.log('\n=============================================');
  console.log('SUCCESS: PortalPay contract deployed at address:');
  console.log(addr);
  console.log('=============================================\n');
  process.exit(0);
}).catch((err) => {
  console.error('\nERROR deploying contract:', err);
  process.exit(1);
});
