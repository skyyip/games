// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-02785d499769.js');self.addEventListener('install',()=>self.skipWaiting());