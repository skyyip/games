// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5a52113fe089.js');self.addEventListener('install',()=>self.skipWaiting());