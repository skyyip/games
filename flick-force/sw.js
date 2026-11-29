// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-24ebb0da45e6.js');self.addEventListener('install',()=>self.skipWaiting());