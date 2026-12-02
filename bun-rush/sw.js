// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-32801cbdc8f7.js');self.addEventListener('install',()=>self.skipWaiting());