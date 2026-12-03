// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-96d747535976.js');self.addEventListener('install',()=>self.skipWaiting());