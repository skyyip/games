// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-62c851255c3f.js');self.addEventListener('install',()=>self.skipWaiting());