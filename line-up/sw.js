// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ce6febadeda7.js');self.addEventListener('install',()=>self.skipWaiting());