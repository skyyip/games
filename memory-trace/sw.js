// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-619c609bccc4.js');self.addEventListener('install',()=>self.skipWaiting());