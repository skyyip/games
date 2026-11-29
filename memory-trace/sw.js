// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9cdef2ae2930.js');self.addEventListener('install',()=>self.skipWaiting());