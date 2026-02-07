import { useState } from 'react';
import { View, ScrollView } from 'react-native';
import { Appbar, Text, TextInput, Button, Chip, HelperText } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';

const categories = ['saas', 'tool', 'app', 'portfolio', 'api', 'open_source', 'other'];

export default function SubmitScreen() {
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [techStack, setTechStack] = useState<string[]>([]);
  const [techInput, setTechInput] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const addTech = () => {
    if (techInput.trim() && !techStack.includes(techInput.trim())) {
      setTechStack([...techStack, techInput.trim()]);
      setTechInput('');
    }
  };

  const removeTech = (tech: string) => {
    setTechStack(techStack.filter((t) => t !== tech));
  };

  const handleSubmit = async () => {
    setLoading(true);
    // Submit logic here
    setTimeout(() => {
      setLoading(false);
      navigation.goBack();
    }, 1500);
  };

  return (
    <View className="flex-1 bg-slate-50">
      <Appbar.Header elevated>
        <Appbar.Action icon="arrow-left" onPress={() => navigation.goBack()} />
        <Appbar.Content title="Submit Project" />
      </Appbar.Header>

      <ScrollView className="flex-1 p-4">
        <Text variant="titleMedium" className="mb-4">
          Share your build with the community
        </Text>

        <TextInput
          label="Project Title *"
          value={title}
          onChangeText={setTitle}
          mode="outlined"
          className="mb-4 bg-white"
        />

        <TextInput
          label="Description *"
          value={description}
          onChangeText={setDescription}
          mode="outlined"
          multiline
          numberOfLines={4}
          className="mb-4 bg-white"
        />

        <Text className="mb-2 text-sm text-slate-600">Category *</Text>
        <View className="mb-4 flex-row flex-wrap gap-2">
          {categories.map((cat) => (
            <Chip
              key={cat}
              selected={category === cat}
              onPress={() => setCategory(cat)}
              className="bg-white">
              {cat.replace('_', ' ')}
            </Chip>
          ))}
        </View>

        <Text className="mb-2 text-sm text-slate-600">Tech Stack</Text>
        <View className="mb-2 flex-row gap-2">
          <TextInput
            label="Add technology"
            value={techInput}
            onChangeText={setTechInput}
            mode="outlined"
            className="flex-1 bg-white"
            onSubmitEditing={addTech}
          />
          <Button mode="contained" onPress={addTech} className="justify-center">
            Add
          </Button>
        </View>
        <View className="mb-4 flex-row flex-wrap gap-2">
          {techStack.map((tech) => (
            <Chip key={tech} onClose={() => removeTech(tech)} className="bg-white">
              {tech}
            </Chip>
          ))}
        </View>

        <TextInput
          label="Live URL"
          value={liveUrl}
          onChangeText={setLiveUrl}
          mode="outlined"
          placeholder="https://your-project.com"
          className="mb-4 bg-white"
        />

        <TextInput
          label="GitHub URL"
          value={githubUrl}
          onChangeText={setGithubUrl}
          mode="outlined"
          placeholder="https://github.com/username/repo"
          className="mb-6 bg-white"
        />

        <Button
          mode="contained"
          onPress={handleSubmit}
          loading={loading}
          disabled={!title || !description || !category}
          className="py-2">
          Submit Project
        </Button>
      </ScrollView>
    </View>
  );
}
