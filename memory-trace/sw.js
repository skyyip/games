// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-0648cfef255e.js');self.addEventListener('install',()=>self.skipWaiting());