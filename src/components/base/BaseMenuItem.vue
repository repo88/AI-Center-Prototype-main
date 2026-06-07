<script setup lang="ts">
withDefaults(
  defineProps<{
    ariaChecked?: boolean;
    disabled?: boolean;
    role?: "menuitem" | "menuitemradio" | "menuitemcheckbox";
    type?: "button" | "submit" | "reset";
  }>(),
  {
    ariaChecked: undefined,
    disabled: false,
    role: "menuitem",
    type: "button",
  },
);

const emit = defineEmits<{
  click: [event: MouseEvent];
}>();
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    :role="role"
    :aria-checked="ariaChecked"
    @click="emit('click', $event)"
  >
    <slot />
  </button>
</template>
