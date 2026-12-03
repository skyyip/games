// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f1b4fc36fc45.js');self.addEventListener('install',()=>self.skipWaiting());